import { usePresence } from '@/regionAPI/presence/queries';
import { LookupModal, InquiryButton, ScrollToTop, StepFormLayout } from '@/components';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import * as XLSX from 'xlsx';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { TbTools, TbPrinter, TbFileExport, TbDownload } from 'react-icons/tb';
import { useStStockRepair } from '@/regionAPI/st/st_stock_repair/queries';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import {
  StockStickyFormHeader,
  VoidModal,
  VoidInformationBanner,
  RecordCreatorInfo,
  STOCK_TOOLS_CATALOG,
} from '@/features/stock/components';
import type {
  StockRepairItem,
  StockRepairFormData,
  RepairLineFormData,
  AuthAccount,
  RepairStatus,
} from '@/regionAPI/st/st_stock_repair/types';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { Alert } from '@/utils/alerts/sweetalert';
import { formatDateTimeThai as formatMetaDate } from '@/utils';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import RepairInfoForm from '../components/form/RepairInfoForm';
import RepairImportHeaderForm from '../components/form/RepairImportHeaderForm';
import RepairPartsTable from '../components/form/RepairPartsTable';
import RepairImportExcelModal from '../components/form/RepairImportExcelModal';
import StockFormPageShell from '@/features/stock/components/layout/StockFormPageShell';
import type { RepairLineVehicleFields } from '../components/form/RepairPartsTable';
import { groupImportLinesByChassis, stripImportLineFields, stripSingleLineFields } from '../components/form/repairImportGrouping';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { showRepairConfirmAlert } from '@/utils/alerts/vehicleConfirmAlert';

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


export interface StockRepairDraftPayload {
  formData: StockRepairFormData;
  repairLines: RepairLineFormData[];
  activeTab: 'import' | 'single';
}

export const STOCK_REPAIR_DRAFT_STORAGE_KEY = 'draft_st_stock_repair';

const StockRepairPage = () => {
  const [searchParams] = useSearchParams();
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
  const { data: employees, fetchUsers } = useSystemUsers();

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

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
  const [activeTab, setActiveTab] = useState<'import' | 'single'>('import');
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
    account?.acc_user,
  );

  const handleAddRepairLine = useCallback(() => {
    const newTempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setRepairLines((prev) => [
      ...prev,
      {
        item_name: '',
        quantity: 1,
        unit_cost: 0,
        item_vat: 0,
        total_inc_vat: 0,
        _isSelected: true,
        tempId: newTempId,
      } as RepairLineFormData & { _isSelected: boolean; tempId: string },
    ]);
  }, []);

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
    setActiveTab('single');
    setFormData({ ...item });
    setRepairLines((item.repair_items || []).map((l: RepairLineFormData) => ({ ...l })));
  }, []);

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<StockRepairDraftPayload>(STOCK_REPAIR_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.chassis_no && !formData.branch_id) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาระบุเลขตัวถังหรือสาขาก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const draftName = `ร่าง: ${formData.job_no || 'ยังไม่มีเลขที่'} - ${formData.chassis_no || 'ไม่ระบุเลขตัวถัง'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData, repairLines, activeTab }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = useCallback((draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData(draft.payload.formData);
    setRepairLines(draft.payload.repairLines);
    setActiveTab(draft.payload.activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (hasInitialized) return;
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    } else if (location.state?.editItem) {
      handleEdit(location.state.editItem);
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    setHasInitialized(true);
  }, [location.state?.editItem, hasInitialized, handleEdit, resetForm, searchParams, loadDraft]);

  const handleOpenVoidModal = (id: number) => {
    setItemToVoid(id);
    setModalOpen('void', true);
  };

  const handleDownloadTemplate = () => {
    try {
      const ws_data = [
        ['ชื่ออะไหล่ / รายการซ่อม', 'จำนวน', 'ราคาต่อหน่วย'],
        ['(Item Name)', '(Quantity)', '(Unit Cost)'],
        ['', '', ''],
        ['', '', ''],
        ['', '', ''],
      ];

      const ws = XLSX.utils.aoa_to_sheet(ws_data);
      ws['!cols'] = [{ wch: 30 }, { wch: 12 }, { wch: 15 }];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Template');

      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `Stock_Repair_Template_${dateStr}.xlsx`;

      XLSX.writeFile(wb, filename);
      Alert.success('ดาวน์โหลดสำเร็จ', `ไฟล์ ${filename} ได้รับการดาวน์โหลดเรียบร้อย`);
    } catch (error) {
      console.error('Error downloading template:', error);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถดาวน์โหลดไฟล์ได้');
    }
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
    if (activeTab === 'import') {
      await handleSubmitImport();
      return;
    }

    if (!formData.job_no || !formData.chassis_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่ JOB และหมายเลขตัวถัง');
      return;
    }
    try {
      const activeLines = repairLines.filter((l) => (l as { _isSelected?: boolean })._isSelected !== false);
      const branchName =
        branches.find((b) => b.id === formData.branch_id)?.og_branch_name || 'ไม่ระบุ';

      (await showRepairConfirmAlert({
        formData,
        repairLines: activeLines,
        branchName,
      })) as { isConfirmed?: boolean };

      Alert.loading('กำลังบันทึกข้อมูล...');
      const cleanedLines = activeLines.map((line) =>
        stripSingleLineFields(line as RepairLineFormData & Record<string, unknown>),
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

  const handleSubmitImport = async () => {
    if (!formData.record_date || !formData.branch_id) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุวันที่และสาขาที่บันทึก');
      return;
    }

    const activeLines = repairLines.filter(
      (l) => (l as { _isSelected?: boolean })._isSelected !== false,
    );
    if (activeLines.length === 0) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาเพิ่มรายการอะไหล่อย่างน้อย 1 รายการ');
      return;
    }

    const missingChassis = activeLines.some(
      (l) => !(l as RepairLineVehicleFields).chassis_no?.trim(),
    );
    if (missingChassis) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขตัวถังในทุกแถวที่เลือก');
      return;
    }

    try {
      Alert.loading('กำลังบันทึกข้อมูล...');

      const grouped = groupImportLinesByChassis(
        activeLines as (RepairLineFormData & RepairLineVehicleFields)[],
      );

      let saved = 0;
      for (const [chassis, lines] of grouped) {
        const first = lines[0]!;
        const vehicleForm: StockRepairFormData = {
          ...formData,
          chassis_no: chassis,
          engine_no: first.engine_no,
          brand: first.brand || '',
          model_desc: first.model_desc || '',
          sub_model: first.sub_model || '',
          color: first.color || '',
          engine_size: first.engine_size || '',
        };

        const cleanedLines = lines.map(stripImportLineFields);

        await addItem(vehicleForm, cleanedLines);
        await upsertVehicle({
          chassis_no: chassis,
          brand_name: first.brand,
          model_name: first.model_desc,
          color_name: first.color,
        } as Parameters<typeof upsertVehicle>[0]);
        saved += 1;
      }

      Alert.success('บันทึกข้อมูลเรียบร้อย', `บันทึก ${saved} รายการ (ตามเลขตัวถัง)`);
      navigate('/stock/repair/history');
    } catch (error) {
      const err = error as { message?: string };
      Alert.error('เกิดข้อผิดพลาด', err.message || 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const isReadOnly = formData.current_status === 'cancelled';

  const vehicleContext: RepairLineVehicleFields = {
    chassis_no: formData.chassis_no,
    engine_no: formData.engine_no,
    brand: formData.brand,
    model_desc: formData.model_desc,
    sub_model: formData.sub_model,
    color: formData.color,
    engine_size: formData.engine_size,
  };

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0"
            title="บันทึกต้นทุนซ่อมรถ"
            icon={TbTools}
            onBack={handleGoBack}
            onCancel={handleGoBack}
            notifySave={
              isReadOnly
                ? undefined
                : {
                    editingId,
                    onCancel: handleGoBack,
                    onSubmit: handleSubmit,
                    onDraft: saveDraft,
                    onBeforeSubmit: () => ({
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
                      'ยอดรวมค่าซ่อม': `${Number(repairLines?.reduce((sum: number, item: any) => sum + (item.total_inc_vat || 0), 0) || 0).toLocaleString()} บาท`,
                    }),
                    formData,
                  }
            }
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
            toolsScope="stock-repair"
            toolsFullCatalog={STOCK_TOOLS_CATALOG}
            toolsCatalog={[
              {
                id: 'print-form',
                label: 'พิมพ์ Form',
                icon: TbPrinter,
                onClick: () => Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
              },
              {
                id: 'export-excel',
                label: 'Export to Excel',
                icon: TbFileExport,
                onClick: () => Alert.info('กำลังส่งออกข้อมูล...', 'ระบบกำลังเตรียมไฟล์ Excel'),
              },
              {
                id: 'download-template',
                label: 'ดาวน์โหลด Template',
                icon: TbDownload,
                onClick: handleDownloadTemplate,
              },
            ]}
            leftActions={
              <InquiryButton
                title="สอบถามรายการซ่อม"
                columns={[
                  { key: 'job_no', label: 'เลขที่บันทึกต้นทุนค่าซ่อม', width: '180px' },
                  { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
                  { key: 'brand', label: 'ยี่ห้อ' },
                  { key: 'model_desc', label: 'รุ่นสินค้าย่อย' },
                  { key: 'record_date', label: 'วันที่บันทึก' },
                ]}
                data={items}
                onSelect={handleEdit}
              />
            }
          />
        }
      >
        <StockFormPageShell
          tabs={[
            { id: 'import', label: 'การนำเข้า' },
            { id: 'single', label: 'บันทึกรายคัน' },
          ]}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as 'import' | 'single')}
          banner={
            formData.current_status === 'cancelled' ? (
              <VoidInformationBanner
                reason={formData.cancel_reason}
                cancelledBy={formData.cancelled_by || 'System'}
                recordDate={formData.cancelled_date}
              />
            ) : null
          }
        >
          {activeTab === 'import' ? (
            <div className="flex flex-col gap-8">
              <RepairImportHeaderForm
                formData={formData}
                setFormData={setFormData}
                branches={branches || []}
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
                showVehicleColumns
                editableVehicleColumns
                hideAddButton
              />
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              <RepairInfoForm
                formData={formData}
                setFormData={setFormData}
                branches={branches || []}
                setChassisModalOpen={() => setModalOpen('chassis', true)}
                isReadOnly={isReadOnly}
                onAddLine={handleAddRepairLine}
              />
              <RepairPartsTable
                embedded
                repairLines={repairLines}
                setRepairLines={setRepairLines}
                vatRate={formData.vat_rate}
                isReadOnly={isReadOnly}
                jobNo={formData.job_no}
                showVehicleColumns
                vehicleContext={vehicleContext}
                hideAddButton
              />
            </div>
          )}
        </StockFormPageShell>

        {/* Recorder Info Card */}
        <RecordCreatorInfo 
          creatorName={formData.created_by || userName || '-'} 
          createdDate={formatMetaDate(formData.created_date) || '-'} 
        />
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
        data={(employees || []).map((s) => ({
          ...s,
          emp_code: String(s.user_id),
          name: `${s.first_name || ''} ${s.last_name || ''}`.trim(),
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
              chassis_no: String(it.chassis_no || it.chassis || ''),
              engine_no: String(it.engine_no || it.engine || ''),
              brand: String(it.brand || ''),
              model_desc: String(it.model_desc || it.model || ''),
              sub_model: String(it.sub_model || ''),
              color: String(it.color || ''),
              engine_size: String(it.engine_size || it.cc || ''),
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
    </div>
  );
};

export default StockRepairPage;
