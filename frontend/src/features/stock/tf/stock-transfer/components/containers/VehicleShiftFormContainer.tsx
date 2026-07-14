import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { TbArrowsRightLeft, TbCar } from 'react-icons/tb';
import { Alert } from '@/utils/alerts/sweetalert';
import {
  LookupModal,
  LookupField,
  StepFormLayout,
  FormSection,
  DashboardMainTable,
} from '@/components';
import { StockStickyFormHeader } from '@/features/stock/components';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { createAuditEntry } from '@/utils/audit/auditLogger';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/queries';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/queries';

const VEHICLE_SHIFT_ALL_COLUMN_KEYS = ['chassis_no', 'model_desc', 'color', 'car_condition'];
const VEHICLE_SHIFT_DEFAULT_VISIBLE_KEYS = [...VEHICLE_SHIFT_ALL_COLUMN_KEYS];

interface ShiftVehicleRow {
  chassis_no: string;
  brand: string;
  model_desc: string;
  color: string;
  car_condition: string;
}

export interface VehicleShiftDraftPayload {
  formData: {
    transfer_no: string;
    from_branch: string;
    to_branch: string;
    from_warehouse: string;
    to_warehouse: string;
    chassis_no: string;
    car_condition: string;
  };
  transferVehicles: any[];
}

export const VEHICLE_SHIFT_DRAFT_STORAGE_KEY = 'draft_st_vehicle_shift';

const VehicleShiftFormContainer = () => {
  const [searchParams] = useSearchParams();
  const { vehicles, upsertVehicle } = useVehicleMaster();
  const { items: transferOrders } = useStStockTransfer();
  const { items: branches } = useSetupBranch();
  const { data: warehouses = [] } = useStWarehouses();

  const branchLookupData = useMemo(
    () => branches.map(b => ({ code: String(b.id), name: b.og_branch_name })),
    [branches],
  );

  const warehouseLookupData = useMemo(
    () => warehouses.map(w => ({ code: w.warehouse_code || String(w.id), name: w.warehouse_name })),
    [warehouses],
  );

  const auth = useAuth();
  const account = auth?.account;

  let userName = 'แอดมินระบบ';
  if (account) {
    if (account.acc_fname) {
      userName = `${account.acc_fname} ${account.acc_lname}`;
    } else {
      userName = account.display_name || account.acc_user || 'User';
    }
  }

  const homeWarehouseName = useMemo(() => {
    const homeWarehouse = warehouses.find(
      (w) => w.is_active && (w.og_branch_id === account?.branch_id || (account?.branch_code && w.branch_code === account?.branch_code))
    );
    return homeWarehouse
      ? `${homeWarehouse.warehouse_code} - ${homeWarehouse.warehouse_name}`
      : '';
  }, [warehouses, account?.branch_id, account?.branch_code]);

  const [formData, setFormData] = useState({
    transfer_no: '',
    from_branch: account?.branch_name || 'สาขาสำนักงานใหญ่',
    to_branch: '',
    from_warehouse: homeWarehouseName,
    to_warehouse: '',
    chassis_no: '',
    car_condition: 'ใหม่',
  });

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = getPresenceUserName(_presenceAccount);

  const _fd = typeof formData !== 'undefined' ? formData : null;
  const _presenceDocId = _fd
    ? (_fd.transfer_no || (_fd as { receive_id?: string }).receive_id || (_fd as { recall_no?: string }).recall_no || (_fd as { id?: string }).id || 'new-document')
    : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
    _presenceAccount?.acc_user,
  );

  useEffect(() => {
    if (homeWarehouseName && !formData.transfer_no) {
      setFormData((p) => ({ ...p, from_warehouse: homeWarehouseName }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeWarehouseName]);

  const [transferVehicles, setTransferVehicles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [modals, setModals] = useState({ chassis: false, branch: false, warehouse: false, transfer: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));
  const [isTransactionActive, setIsTransactionActive] = useState(true);

  const shiftColumnDefs = useMemo(
    () => [
      { key: 'chassis_no', header: 'เลขตัวถัง', sortable: true, render: (row: ShiftVehicleRow) => row.chassis_no },
      { key: 'model_desc', header: 'รายละเอียดรถ (ยี่ห้อ / รุ่น)', sortable: true, render: (row: ShiftVehicleRow) => `${row.brand} ${row.model_desc}` },
      { key: 'color', header: 'สีรถ', sortable: true, render: (row: ShiftVehicleRow) => row.color },
      {
        key: 'car_condition',
        header: 'ประเภท',
        render: (row: ShiftVehicleRow) => (
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
            row.car_condition === 'ใหม่' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-blue-50 text-blue-600 border-blue-100'
          }`}>
            {row.car_condition}
          </span>
        ),
      },
    ],
    [],
  );

  const {
    visibleColumns: shiftVisibleColumns,
    handleColumnOrderChange: handleShiftColumnOrderChange,
    columnPickerProps: shiftColumnPickerProps,
  } = useStockTableColumns(shiftColumnDefs, {
    allKeys: VEHICLE_SHIFT_ALL_COLUMN_KEYS,
    defaultVisibleKeys: VEHICLE_SHIFT_DEFAULT_VISIBLE_KEYS,
    storageKey: 'stock.transfer.vehicleShift.columns',
  });

  const handleNew = () => {
    const startNew = () => {
      setFormData({
        transfer_no: '', from_branch: account?.branch_name || 'สาขาสำนักงานใหญ่', to_branch: '',
        from_warehouse: homeWarehouseName, to_warehouse: '', chassis_no: '', car_condition: 'ใหม่',
      });
      setTransferVehicles([]);
      setSearchQuery('');
      setIsTransactionActive(true);
    };

    if (isTransactionActive) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการโยกรถนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(r => {
        if (r.isConfirmed) {
          startNew();
          setIsTransactionActive(false);
        }
      });
      return;
    }

    startNew();
  };

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: Boolean(formData.chassis_no || formData.to_warehouse),
    onConfirmLeave: () => handleNew(),
    backUrl: '/stock/extras',
  });

  const draftStorage = useDraftStorage<VehicleShiftDraftPayload>(VEHICLE_SHIFT_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.transfer_no) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกใบสั่งโยกย้ายก่อนบันทึกร่าง');
      return;
    }
    const draftName = `ร่าง: ${formData.transfer_no} - ${formData.to_branch || 'ไม่ระบุปลายทาง'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(formData.transfer_no, draftName, { formData, transferVehicles }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    setFormData(draft.payload.formData);
    setTransferVehicles(draft.payload.transferVehicles);
    setIsTransactionActive(true);
  };

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async () => {
    if (!formData.transfer_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุใบสั่งโยกย้าย (ใบโอนย้าย)');
      return;
    }
    if (transferVehicles.length === 0) {
      Alert.error('ข้อมูลไม่พบ', 'ไม่พบรถในใบสั่งโยกย้ายนี้');
      return;
    }
    if (!formData.to_warehouse) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุคลังปลายทาง');
      return;
    }

    Alert.loading('กำลังประมวลผลข้อมูล...');
    try {
      const auditLog = createAuditEntry({
        action_type: 'UPDATE',
        module_name: 'vehicle-shift',
        ref_no: formData.transfer_no,
        vehicle_id: 'Multiple',
        performed_by: userName,
        reason: `โยกรถตามใบสั่ง ${formData.transfer_no}`,
        changes: [
          { field_name: 'warehouse', field_label: 'คลังสินค้า', old_value: formData.from_warehouse, new_value: formData.to_warehouse },
        ],
      });
      console.log('[SHIFT AUDIT LOG]:', auditLog);

      for (const v of transferVehicles) {
        const masterV = vehicles.find(m => m.chassis_no === v.chassis_no);
        if (masterV) {
          await upsertVehicle({
            ...masterV,
            warehouse_name: formData.to_warehouse,
            updated_at: new Date().toISOString(),
          });
        }
      }

      Alert.success('บันทึกข้อมูลเรียบร้อย', 'โยกรถสำเร็จ');
      handleNew();
    } catch {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถโยกรถได้');
    }
  };

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader
            topOffset="top-0"
            onCancel={handleGoBack}
            activeUsers={activeUsers}
            myPresenceId={presenceMyId}
            newLabel="เพิ่มรายการใหม่"
            onNew={handleNew}
            onVoid={() => Alert.info('Coming Soon', 'ระบบยกเลิกกำลังพัฒนา')}
            voidLabel="ยกเลิกเอกสาร"
            title="การโยกรถ"
            icon={TbArrowsRightLeft}
            onBack={handleGoBack}
            notifySave={{
              triggerId: 'notifysave-submit-btn-shift',
              editingId: null,
              onCancel: handleNew,
              onSubmit: handleSubmit,
              onDraft: saveDraft,
              onBeforeSubmit: () => ({
                'ใบสั่งโยกย้าย (อ้างอิง)': formData.transfer_no || '-',
                'สาขาต้นทาง': formData.from_branch || '-',
                'คลังต้นทาง': formData.from_warehouse || '-',
                'สาขาปลายทาง': formData.to_branch || '-',
                'คลังปลายทาง': formData.to_warehouse || '-',
                'จำนวนรถที่โยกย้าย': `${transferVehicles?.length || 0} คัน`,
              }),
              formData,
            }}
            recorderName={userName}
            recordDate={new Date().toLocaleDateString('th-TH')}
            docNo={formData.transfer_no || '--'}
            docLabel="ใบสั่งโยกย้าย"
            saveLabel="ยืนยันการโยกย้าย"
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="p-6 lg:p-8 space-y-6">
            <FormSection title="ข้อมูลใบสั่งและการอ้างอิง" cols={4}>
              <LookupField
                label="ใบสั่งโยกย้าย (อ้างอิงใบโอน)"
                value={formData.transfer_no}
                onClick={() => setModal('transfer', true)}
                required
                placeholder="คลิกเพื่อเลือกใบสั่งโยกย้าย..."
              />
            </FormSection>

            {transferVehicles.length > 0 && (
              <div className="mt-8 space-y-4 animate-fadeIn">
                <DashboardMainTable
                  title={`รายการรถในใบสั่ง ${formData.transfer_no}`}
                  icon={TbCar}
                  isWhiteHeader={true}
                  searchConfig={{
                    value: searchQuery,
                    onChange: setSearchQuery,
                    placeholder: 'ค้นหาเลขตัวถัง, ยี่ห้อ, สี...',
                  }}
                  headerActions={<StockColumnPicker {...shiftColumnPickerProps} />}
                  enableColumnReorder
                  onColumnOrderChange={handleShiftColumnOrderChange}
                  data={transferVehicles.filter(v =>
                    !searchQuery ||
                    v.chassis_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    v.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    v.model_desc?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    v.color?.toLowerCase().includes(searchQuery.toLowerCase()),
                  )}
                  columns={shiftVisibleColumns}
                />
              </div>
            )}

            <FormSection title="ข้อมูลการโยกย้าย (ต้นทาง -> ปลายทาง)" cols={4}>
              <LookupField label="สาขาต้นทาง" value={formData.from_branch} onClick={() => {}} disabled />
              <LookupField label="คลังต้นทาง" value={formData.from_warehouse} onClick={() => {}} disabled />
              <LookupField label="สาขาปลายทาง" value={formData.to_branch} onClick={() => setModal('branch', true)} required />
              <LookupField label="คลังปลายทาง" value={formData.to_warehouse} onClick={() => setModal('warehouse', true)} required />
            </FormSection>

          </div>
        </div>
      </StepFormLayout>

      <LookupModal
        open={modals.transfer}
        title="เลือกใบสั่งโยกย้าย"
        data={transferOrders.map(t => ({
          transfer_no: t.transfer_no,
          from_branch: t.from_branch_name || '-',
          to_branch: t.to_branch_name || '-',
          from_warehouse: t.from_warehouse_name || '-',
          to_warehouse: t.to_warehouse_name || '-',
          vehicles: (t.vehicles || []).map(v => ({
            chassis_no: v.chassis_no,
            brand: v.brand,
            model_desc: v.model_desc || v.model_name,
            color: v.color,
            car_condition: v.condition,
          })),
        }))}
        columns={[
          { key: 'transfer_no', label: 'เลขที่ใบโอน' },
          { key: 'from_branch', label: 'สาขาต้นทาง' },
          { key: 'to_branch', label: 'สาขาปลายทาง' },
        ]}
        onSelect={(v: { transfer_no: string; from_branch: string; to_branch: string; from_warehouse: string; to_warehouse: string; vehicles: any[] }) => {
          setFormData(p => ({
            ...p,
            transfer_no: v.transfer_no,
            from_branch: v.from_branch,
            to_branch: v.to_branch,
            from_warehouse: v.from_warehouse,
            to_warehouse: v.to_warehouse,
          }));
          setTransferVehicles(v.vehicles);
          setModal('transfer', false);
        }}
        onClose={() => setModal('transfer', false)}
      />

      <LookupModal
        open={modals.branch}
        title="เลือกสาขาปลายทาง"
        data={branchLookupData}
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสาขา' }]}
        onSelect={(v: { name: string }) => {
          setFormData(p => ({ ...p, to_branch: v.name }));
          setModal('branch', false);
        }}
        onClose={() => setModal('branch', false)}
      />

      <LookupModal
        open={modals.warehouse}
        title="เลือกคลังปลายทาง"
        data={warehouseLookupData}
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อคลัง' }]}
        onSelect={(v: { code: string; name: string }) => {
          setFormData(p => ({ ...p, to_warehouse: `${v.code} - ${v.name}` }));
          setModal('warehouse', false);
        }}
        onClose={() => setModal('warehouse', false)}
      />
    </div>
  );
};

export default VehicleShiftFormContainer;
