import { usePresence } from '@/regionAPI/presence/hook';
import { LookupModal, InquiryButton, ScrollToTop, StepFormLayout } from '@/components';
import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbTools, TbUser } from 'react-icons/tb';
import { useStStockRepair } from '@/regionAPI/st/st_stock_repair/hook';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import {
  StockStickyFormHeader,
  ActionSpeedDial,
  VoidModal,
  VoidInformationBanner,
} from '../../../components';
import type {
  StockRepairItem,
  StockRepairFormData,
  RepairLineFormData,
  AuthAccount,
  RepairStatus,
} from '../types';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { Alert } from '@/utils/sweetalert';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import RepairInfoForm from '../components/form/RepairInfoForm';
import RepairPartsTable from '../components/form/RepairPartsTable';
import RepairImportExcelModal from '../components/form/RepairImportExcelModal';
import NotifySave from '@/components/notifysave/NotifySave';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/hook';
import { showRepairConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';

const emptyForm: StockRepairFormData = {
  record_no: '',
  job_no: '',
  chassis_no: '',
  contract_no: '',
  brand: '',
  model_name: '',
  model_desc: '',
  sub_model: '',
  color: '',
  type_code: '',
  engine_size: '',
  condition: 'รถใหม่',
  license_plate: '',
  branch_id: 0,
  staff_id: '',
  staff_name: '',
  mechanic_id: '',
  mechanic_name: '',
  record_date: new Date().toISOString().split('T')[0] ?? '',
  vat_rate: 7,
  current_status: 'pending',
  created_by: '',
  created_date: '',
};

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

const StockRepairPage = () => {
  const auth = useAuth();
  const account = auth?.account as AuthAccount | null;
  let userName = 'แอดมินระบบ';
  if (account) {
    userName = account.acc_fname
      ? `${account.acc_fname} ${account.acc_lname}`
      : account.display_name || account.acc_user || 'User';
  }

  const [statusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
  const [page] = useState(1);
  const [pageSize] = useState(10);
  const { items, addItem, updateItem, requestCancel, fetchItems } = useStStockRepair();
  const { items: branches } = useSetupBranch();
  const { vehicles, error: vehiclesError, refresh: refreshVehicles, upsertVehicle } =
    useVehicleMaster();
  const employees: Record<string, unknown>[] = [];

  useEffect(() => {
    if (vehiclesError) {
      Alert.error('ข้อผิดพลาดข้อมูลรถ', vehiclesError);
    }
  }, [vehiclesError]);

  useEffect(() => {
    const statusMap: Record<string, RepairStatus | undefined> = {
      recorded: 'completed',
      pending: 'pending',
      cancelled: 'cancelled',
      all: undefined,
    };
    fetchItems(statusMap[statusFilter], page, pageSize);
  }, [fetchItems, statusFilter, page, pageSize]);

  const location = useLocation();
  const navigate = useNavigate();
  const [hasInitialized, setHasInitialized] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [modals, setModals] = useState({
    branch: false,
    chassis: false,
    staff: false,
    void: false,
  });
  const setModalOpen = (key: keyof typeof modals, open: boolean) => {
    if (key === 'chassis' && open) refreshVehicles();
    setModals((prev) => ({ ...prev, [key]: open }));
  };

  const [itemToVoid, setItemToVoid] = useState<number | null>(null);
  const [formData, setFormData] = useState<StockRepairFormData>({ ...emptyForm });
  const [repairLines, setRepairLines] = useState<RepairLineFormData[]>([]);

  const presenceUserName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() ||
      account.acc_user ||
      'User'
    : 'User';
  const presenceDocId = formData.job_no || formData.record_no || 'stock-repair-new';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    presenceUserName,
    presenceDocId,
    account?.branch_name || 'Sunshine',
    account?.department || 'ไม่ระบุแผนก',
  );

  const resetForm = useCallback(() => {
    setFormData({ 
      ...emptyForm,
      branch_id: account?.branch_id || 0,
      staff_id: account?.acc_user || '',
      staff_name: userName || '',
    });
    setRepairLines([]);
    setEditingId(null);
  }, [account, userName]);

  const isTransactionActive = Boolean(formData.job_no || editingId);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive,
    onConfirmLeave: resetForm,
    backUrl: '/stock/repair/history',
  });

  const handleNew = () => {
    if (isTransactionActive || editingId) {
      Alert.confirm(
        'ยกเลิกรายการ?',
        'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด',
      ).then((result) => {
        if (result.isConfirmed) resetForm();
      });
      return;
    }
    resetForm();
  };



  const handleEdit = useCallback((item: StockRepairItem) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setRepairLines((item.repair_items || []).map((l: RepairLineFormData) => ({ ...l })));
  }, []);

  useEffect(() => {
    if (hasInitialized) return;
    if (location.state?.editItem) {
      handleEdit(location.state.editItem);
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    setHasInitialized(true);
  }, [location.state?.editItem, hasInitialized, handleEdit, resetForm]);

  const handleOpenVoidModal = (id: number) => {
    setItemToVoid(id);
    setModalOpen('void', true);
  };

  const handleConfirmVoid = (reason: string) => {
    if (itemToVoid) {
      requestCancel(itemToVoid, reason);
      setModalOpen('void', false);
      setItemToVoid(null);
      Alert.success('ยกเลิกรายการสำเร็จ');
    }
  };

  const handleSubmit = async () => {
    if (!formData.job_no || !formData.chassis_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่ JOB และหมายเลขตัวถัง');
      return;
    }
    try {
      const activeLines = repairLines.filter((l) => (l as { _isSelected?: boolean })._isSelected !== false);
      const branchName =
        branches.find((b) => b.id === formData.branch_id)?.branch_name || 'ไม่ระบุ';

      (await showRepairConfirmAlert({
        formData,
        repairLines: activeLines,
        branchName,
      })) as { isConfirmed?: boolean };

      Alert.loading('กำลังบันทึกข้อมูล...');
      const cleanedLines = activeLines.map(
        ({ _isSelected, tempId, originalIndex, id, ...rest }: RepairLineFormData & Record<string, unknown>) =>
          rest,
      );

      if (editingId) {
        await updateItem(editingId, formData, cleanedLines);
      } else {
        await addItem(formData, cleanedLines);
      }

      if (formData.chassis_no) {
        await upsertVehicle({
          chassis_no: formData.chassis_no,
          license_plate: formData.license_plate,
          brand_name: formData.brand,
          model_name: formData.model_desc,
          color_name: formData.color,
        } as Parameters<typeof upsertVehicle>[0]);
      }

      Alert.success('บันทึกข้อมูลเรียบร้อย');
      navigate('/stock/repair/history');
    } catch (error) {
      const err = error as { message?: string };
      Alert.error('เกิดข้อผิดพลาด', err.message || 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const isReadOnly = formData.current_status === 'cancelled';

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0"
            title="บันทึกต้นทุนซ่อมรถ"
            icon={TbTools}
            onBack={handleGoBack}
            onCancel={handleGoBack}
            onSave={isReadOnly ? undefined : () => document.getElementById('notifysave-submit-btn')?.click()}
            onNew={handleNew}
            onVoid={
              !editingId || isReadOnly ? undefined : () => handleOpenVoidModal(editingId)
            }
            voidLabel="ยกเลิกเอกสาร"
            recorderName={formData.created_by || userName || '-'}
            recordDate={formatMetaDate(formData.created_date) || '-'}
            docNo={formData.job_no || '--'}
            docLabel="เลขที่บันทึกต้นทุนค่าซ่อม"
            saveLabel="บันทึกงานซ่อม"
            newLabel="เพิ่มรายการใหม่"
            activeUsers={activeUsers} myPresenceId={presenceMyId}
            leftActions={
              <InquiryButton
                title="สอบถามรายการซ่อม"
                columns={[
                  { key: 'job_no', label: 'เลขที่บันทึกต้นทุนค่าซ่อม', width: '180px' },
                  { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
                  { key: 'brand', label: 'ยี่ห้อ' },
                  { key: 'model_desc', label: 'รุ่นย่อย' },
                  { key: 'record_date', label: 'วันที่บันทึก' },
                ]}
                data={items}
                onSelect={handleEdit}
              />
            }
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="p-4">
            <div className="min-h-[500px] flex flex-col gap-8">
              {formData.current_status === 'cancelled' && (
                <VoidInformationBanner
                  reason={formData.cancel_reason}
                  cancelledBy={formData.cancelled_by || 'System'}
                  recordDate={formData.cancelled_date}
                />
              )}

              <RepairInfoForm
                formData={formData}
                setFormData={setFormData}
                branches={branches || []}
                setChassisModalOpen={() => setModalOpen('chassis', true)}
                isReadOnly={isReadOnly}
              />

              <RepairPartsTable
                embedded
                repairLines={repairLines}
                setRepairLines={setRepairLines}
                vatRate={formData.vat_rate}
                isReadOnly={isReadOnly}
                onImportExcel={() => setIsImportModalOpen(true)}
                jobNo={formData.job_no}
              />
              
              {!isReadOnly && (
                 <NotifySave 
                    hideButtons={true}
                    editingId={editingId} 
                    onCancel={handleGoBack} 
                    onSubmit={handleSubmit} 
                    onBeforeSubmit={() => ({
                      'เลขที่บันทึกซ่อม': formData.record_no || 'สร้างใหม่อัตโนมัติ',
                      'เลขที่ใบสั่งซ่อม (JOB)': formData.job_no || '-',
                      'วันที่ซ่อม': formData.record_date || '-',
                      'พนักงานรับเรื่อง': formData.staff_name || '-',
                      'ช่างผู้ซ่อม': formData.mechanic_name || '-',
                      'เลขตัวถังรถ': formData.chassis_no || '-',
                      'ทะเบียนรถ': formData.license_plate || '-',
                      'รุ่นรถย่อย': formData.sub_model || '-',
                      'เลขที่สัญญา': formData.contract_no || '-',
                      'เกรดรถหลังซ่อม': formData.vehicle_grade || 'N/A',
                      'ยอดรวมค่าซ่อม': `${Number(repairLines?.reduce((sum: number, item: any) => sum + (item.total_inc_vat || 0), 0) || 0).toLocaleString()} บาท`
                    })}
                    formData={formData} 
                 />
              )}
            </div>
          </div>
        </div>

        {/* Recorder Info Card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center justify-between mt-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center text-primary-600 border border-primary-100">
              <TbUser size={24} />
            </div>
            <div>
              <div className="text-sm text-gray-500 font-medium">ผู้ทำรายการ (พนักงานที่ล็อกอิน)</div>
              <div className="text-base font-bold text-gray-900">{formData.created_by || userName || '-'}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 font-medium">วัน-เวลาที่บันทึกข้อมูล</div>
            <div className="text-base font-semibold text-gray-900">{formatMetaDate(formData.created_date) || '-'}</div>
          </div>
        </div>
      </StepFormLayout>

      <LookupModal
        open={modals.branch}
        title="เลือกสาขาที่บันทึก"
        data={branches}
        columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]}
        onSelect={(b: BranchItem) => {
          setFormData({ ...formData, branch_id: b.id || 0 });
          setModalOpen('branch', false);
        }}
        onClose={() => setModalOpen('branch', false)}
      />
      <LookupModal
        open={modals.chassis}
        title="ค้นหาข้อมูลรถ"
        data={vehicles.map((v) => ({
          ...v,
          brand: v.brand_name,
          model_desc: v.model_name,
          color: v.color_name,
          license_plate: v.license_plate || '-',
        }))}
        columns={[
          { key: 'chassis_no', label: 'เลขตัวถัง', width: '180px' },
          { key: 'contract_no', label: 'เลขที่สัญญาขาย', width: '150px' },
          { key: 'brand', label: 'ยี่ห้อ / รุ่น' },
        ]}
        onSelect={(v: Record<string, string>) => {
          setFormData({
            ...formData,
            chassis_no: v.chassis_no || '',
            contract_no: v.contract_no || '',
            brand: v.brand_name || '',
            model_name: v.model_name || '',
            model_desc: v.model_name || '',
            color: v.color_name || '',
            engine_size: String(v.engine_size || ''),
            license_plate: v.license_plate === '-' ? '' : v.license_plate,
            condition: v.condition === 'ใหม่' ? 'รถใหม่' : 'รถมือสอง',
          });
          setModalOpen('chassis', false);
        }}
        onClose={() => setModalOpen('chassis', false)}
      />
      <LookupModal
        open={modals.staff}
        title="เลือกพนักงาน"
        data={(employees || []).map((s: Record<string, unknown>) => ({
          ...s,
          emp_code: s.employee_code,
          name: `${s.first_name} ${s.last_name}`,
        }))}
        columns={[
          { key: 'emp_code', label: 'รหัสพนักงาน', width: '100px' },
          { key: 'name', label: 'ชื่อพนักงาน' },
        ]}
        onSelect={(s: Record<string, string>) => {
          setFormData({ ...formData, staff_id: s.emp_code || '', staff_name: s.name || '' });
          setModalOpen('staff', false);
        }}
        onClose={() => setModalOpen('staff', false)}
      />

      <RepairImportExcelModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={(imported) => {
          if (imported.length > 0) {
            const lines: RepairLineFormData[] = imported.map((it: Record<string, unknown>) => ({
              item_name: String(it.item_name || it.detail || 'อะไหล่นำเข้า'),
              quantity: Number(it.quantity) || 1,
              unit_cost: Number(it.unit_cost || it.price) || 0,
              item_vat: 0,
              total_inc_vat: 0,
            }));
            setRepairLines((prev) => [...prev, ...lines]);
            Alert.success('นำเข้าสำเร็จ', `นำเข้าข้อมูลจำนวน ${lines.length} รายการเรียบร้อย`);
          }
        }}
      />

      <VoidModal
        open={modals.void}
        onClose={() => setModalOpen('void', false)}
        onConfirm={handleConfirmVoid}
        title="ยกเลิกงานซ่อมรถ"
        docNo={items.find((i) => i.id === itemToVoid)?.job_no || '--'}
        docType="ใบบันทึกรายการซ่อม/อะไหล่"
        requestedBy={userName}
        voidDate={new Date().toLocaleDateString('th-TH')}
      />

      <ScrollToTop />
      <ActionSpeedDial
        actions={['export_excel', 'print_form']}
        onAction={(action) => {
          if (action === 'print_form') {
            Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
          }
          if (action === 'export_excel') {
            Alert.info('กำลังส่งออกข้อมูล...', 'ระบบกำลังเตรียมไฟล์ Excel');
          }
        }}
      />
    </div>
  );
};

export default StockRepairPage;
