import { LookupModal, InquiryButton, ScrollToTop, StickyFormHeader, ActionSpeedDial, StepFormLayout, PageTitle } from '@/components';
import { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbTools, TbDeviceFloppy } from 'react-icons/tb';
import { FaRegFileExcel } from 'react-icons/fa6';
import { useStockRepair } from '../hooks/useStockRepair';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import type { DateFilterValue } from '@/components';
import { VoidModal, VoidInformationBanner } from '../../../components';
import type { StockRepairItem, StockRepairFormData, RepairLineFormData, AuthAccount, RepairStatus } from '../types';
import type { BranchItem } from '@/features/stock/types';
import { Alert } from '@/utils/sweetalert';
import RepairInfoForm from '../components/RepairInfoForm';
import RepairPartsTable from '../components/RepairPartsTable';
import RepairInquiryView from '../components/RepairInquiryView';
import RepairDashboard from '../components/RepairDashboard';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';
import { BodyText } from '@/components/data-display/Typography';
import { showRepairConfirmAlert } from '@/utils/vehicleConfirmAlert';

const emptyForm: StockRepairFormData = {
  record_no: '', job_no: '', chassis_no: '', contract_no: '', brand: '', model_name: '', model_desc: '', sub_model: '', color: '',
  type_code: '', engine_size: '', condition: 'รถใหม่',
  license_plate: '', branch_id: 0, staff_id: '', staff_name: '', mechanic_id: '', mechanic_name: '',
  record_date: new Date().toISOString().split('T')[0] ?? '',
  vat_rate: 7, current_status: 'pending',
  created_by: '', created_date: '',
};

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

const StockRepairPage = () => {
  const auth = useAuth();
  const account = auth?.account as AuthAccount | null;
  let userName = 'แอดมินระบบ';
  if (account) {
    userName = account.acc_fname
      ? `${account.acc_fname} ${account.acc_lname}`
      : (account.display_name || account.acc_user || 'User');
  }

  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({ mode: 'range' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { items, allItems, pagination, addItem, updateItem, requestCancel, fetchItems } = useStockRepair();
  const { items: branches } = useSetupBranch();
  const { vehicles, isLoading: isVehiclesLoading, error: vehiclesError, refresh: refreshVehicles, upsertVehicle } = useVehicleMaster();
  const { generateDocumentNumber } = useDocumentGenerator();
  const { data: employees } = useEmployee();

  // Handle vehicle master error
  useEffect(() => {
    if (vehiclesError) {
      Alert.error('ข้อผิดพลาดข้อมูลรถ', vehiclesError);
    }
  }, [vehiclesError]);

  // 🔄 Fetch data when filters or pagination change
  useEffect(() => {
    const statusMap: Record<string, RepairStatus | undefined> = {
      recorded: 'completed',
      pending: 'pending',
      cancelled: 'cancelled',
      all: undefined
    };
    fetchItems(statusMap[statusFilter], page, pageSize);
  }, [fetchItems, statusFilter, page, pageSize]);

  const location = useLocation();
  const navigate = useNavigate();
  const [hasInitialized, setHasInitialized] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'parts'>('info');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'repair_form' | 'inquiry'>('repair_form');
  const [modals, setModals] = useState({ branch: false, chassis: false, staff: false, mechanic: false, jobs: false, void: false });
  const setModalOpen = (key: keyof typeof modals, open: boolean) => {
    if (key === 'chassis' && open) refreshVehicles();
    setModals(prev => ({ ...prev, [key]: open }));
  };

  const [itemToVoid, setItemToVoid] = useState<number | null>(null);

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
  const [formData, setFormData] = useState<StockRepairFormData>({ ...emptyForm });
  const [repairLines, setRepairLines] = useState<RepairLineFormData[]>([]);

  // Local filtering for search (only among current page items for UI speed)
  const filteredItems = useMemo(() => items.filter(i => {
    const matchesSearch = (i.job_no || '').toLowerCase().includes(searchTerm.toLowerCase()) || (i.chassis_no || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }), [items, searchTerm]);

  const resetForm = () => { setFormData({ ...emptyForm }); setRepairLines([]); setEditingId(null); };

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      resetForm();
      const branchInfo = branches.find(b => b.id === formData.branch_id);
      const branchCode = branchInfo?.branch_code || 'B01';
      const newJobNo = generateDocumentNumber('JOB', branchCode);
      setFormData({ ...emptyForm, job_no: newJobNo });
      setViewMode('repair_form'); setActiveTab('info');
    };
    if (isQuickAction) reset();
    else Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then(r => { if (r.isConfirmed) reset(); });
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { importFromExcel } = await import('@/features/stock/utils/excelUtils');
      const items = await importFromExcel(file);
      if (items.length > 0) {
        // Map excel data to repair lines
        const lines: RepairLineFormData[] = items.map((it: any) => ({
          item_name: it.item_name || it.detail || 'อะไหล่นำเข้า',
          quantity: Number(it.quantity) || 1,
          unit_cost: Number(it.unit_cost || it.price) || 0,
          item_vat: 0,
          total_inc_vat: 0
        }));
        setRepairLines(prev => [...prev, ...lines]);
        setActiveTab('parts');
        Alert.success('นำเข้าสำเร็จ', `นำเข้าข้อมูลจำนวน ${lines.length} รายการเรียบร้อย`);
      }
      e.target.value = '';
    } catch (error) {
      console.error(error);
      Alert.error('นำเข้าไม่สำเร็จ', 'กรุณาตรวจสอบรูปแบบไฟล์ Excel อีกครั้ง');
    }
  };

  const handleEdit = (item: StockRepairItem) => {
    setEditingId(item.id); setFormData({ ...item });
    setRepairLines((item.repair_items || []).map((l: RepairLineFormData) => ({ ...l })));
    setViewMode('repair_form'); setActiveTab('info');
  };

  useEffect(() => {
    if (hasInitialized) return;
    if (location.state?.editItem) {
      handleEdit(location.state.editItem);
      window.history.replaceState({}, document.title);
      setHasInitialized(true);
    } else if (branches.length > 0) {
      resetForm();
      const branchCode = branches[0]?.branch_code || 'B01';
      const newJobNo = generateDocumentNumber('JOB', branchCode);
      setFormData(prev => ({ ...prev, job_no: newJobNo, branch_id: branches[0]?.id || 0 }));
      setViewMode('repair_form');
      setHasInitialized(true);
    }
  }, [location.state?.editItem, branches, generateDocumentNumber, hasInitialized]);

  const handleSubmit = async () => {
    if (!formData.job_no || !formData.chassis_no) { Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่ JOB และหมายเลขตัวถัง'); return; }
    try {
      const activeLines = repairLines
        .filter((l: any) => l._isSelected !== false);

      const branchName = branches.find(b => b.id === formData.branch_id)?.branch_name || 'ไม่ระบุ';

      // 🔍 Recheck confirmation modal matching /stock/receive design patterns
      const confirmResult = await showRepairConfirmAlert({
        formData,
        repairLines: activeLines,
        branchName,
      });

      if (!confirmResult.isConfirmed) return;

      Alert.loading('กำลังบันทึกข้อมูล...');
      const cleanedLines = activeLines
        .map(({ _isSelected, tempId, originalIndex, id, ...rest }: any) => rest);

      if (editingId) { 
        await updateItem(editingId, formData, cleanedLines); 
      } else { 
        await addItem(formData, cleanedLines); 
      }

      // 🔗 Auto-sync with Master Vehicle
      if (formData.chassis_no) {
        await upsertVehicle({
          chassis_no: formData.chassis_no,
          contract_no: formData.contract_no,
          license_plate: formData.license_plate,
          brand_name: formData.brand,
          model_name: formData.model_desc,
          color_name: formData.color,
          // If it has a contract, it's 'Reserved' (จองแล้ว)
          stock_status: formData.contract_no ? 'จองแล้ว' : 'พร้อมขาย'
        } as any);
      }

      setViewMode('repair_form'); 
      Alert.success('บันทึกข้อมูลเรียบร้อย');
      navigate('/stock/repair/history');
    } catch (error) {
      const err = error as { message?: string };
      Alert.error('เกิดข้อผิดพลาด', err.message || 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const renderContent = () => {
    if (viewMode === 'repair_form') {
      const isReadOnly = formData.current_status === 'cancelled';
      const tools = (
        <>
          {/* Excel Import in Tools Card */}
          <input
            id="repair-excel-import"
            type="file"
            accept=".xlsx, .xls, .csv"
            className="hidden"
            onChange={handleImportExcel}
          />
          <button
            type="button"
            onClick={() => document.getElementById('repair-excel-import')?.click()}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 text-xs font-semibold text-zinc-700 hover:text-primary-700 rounded-xl transition active:scale-95 cursor-pointer"
          >
            <FaRegFileExcel className="h-4 w-4 text-emerald-600 shrink-0" />
            นำเข้าอะไหล่จาก Excel
          </button>
        </>
      );

      return (
        <StepFormLayout
          header={
            <StickyFormHeader
              title="บันทึกต้นทุนซ่อม" icon={TbTools}
              onBack={() => navigate('/stock/repair/history')} 
              onSave={isReadOnly ? undefined : handleSubmit}
              onNew={() => handleNew(false)}
              recorderName={formData.created_by || userName || '-'}
              recordDate={formatMetaDate(formData.created_date) || '-'}
              docNo={formData.job_no || '--'} docLabel="เลขที่ JOB" saveLabel="บันทึกงานซ่อม"
              leftActions={
                <InquiryButton title="สอบถามรายการซ่อม"
                  columns={[{ key: 'job_no', label: 'เลขที่ JOB', width: '180px' }, { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }, { key: 'record_date', label: 'วันที่บันทึก' }]}
                  data={items} onSelect={handleEdit} />
              }
            />
          }
          steps={[
            {
              id: 'info',
              title: 'ข้อมูลการซ่อม',
              subtitle: 'บันทึกรายละเอียดงานซ่อม',
              isActive: activeTab === 'info',
              onClick: () => setActiveTab('info')
            },
            {
              id: 'parts',
              title: 'รายการอะไหล่',
              subtitle: `${repairLines.filter((l: any) => l._isSelected !== false).length}/${repairLines.length} รายการอะไหล่`,
              isActive: activeTab === 'parts',
              onClick: () => setActiveTab('parts')
            }
          ]}
          tools={tools}
        >
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-800">
                {activeTab === 'info' ? (
                  <><TbTools className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลการซ่อม (Info)</PageTitle></>
                ) : (
                  <><TbTools className="text-primary-500 w-6 h-6" /> <PageTitle>รายการอะไหล่ (Parts)</PageTitle></>
                )}
              </div>
              <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                {editingId ? `Edit / ${formData.job_no}` : 'รายการใหม่'}
              </BodyText>
            </div>

            <div className="p-6">
              {formData.current_status === 'cancelled' && (
                <div className="mb-6">
                  <VoidInformationBanner 
                    reason={formData.cancel_reason} 
                    cancelledBy={formData.cancelled_by || 'System'} 
                    recordDate={formData.cancelled_date} 
                  />
                </div>
              )}

              {activeTab === 'info' ? (
                <RepairInfoForm 
                  formData={formData} 
                  setFormData={setFormData} 
                  branches={branches} 
                  setBranchModalOpen={() => setModalOpen('branch', true)} 
                  setStaffModalOpen={() => setModalOpen('staff', true)} 
                  setMechanicModalOpen={() => setModalOpen('mechanic', true)} 
                  setChassisModalOpen={() => setModalOpen('chassis', true)} 
                  isReadOnly={isReadOnly}
                />
              ) : (
                <RepairPartsTable repairLines={repairLines} setRepairLines={setRepairLines} vatRate={formData.vat_rate} isReadOnly={isReadOnly} />
              )}
            </div>
          </div>
        </StepFormLayout>
      );
    }
    return (
      <RepairDashboard
        items={allItems} 
        paginatedItems={filteredItems} 
        totalItems={pagination.total}
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter} 
        setStatusFilter={(s: any) => { setStatusFilter(s); setPage(1); }}
        dateFilterVal={dateFilterVal}
        setDateFilterVal={setDateFilterVal}
        currentPage={page} 
        setCurrentPage={setPage}
        pageSize={pageSize} 
        setPageSize={setPageSize}
        onNew={() => handleNew(true)} 
        onEdit={handleEdit}
        onRequestCancel={handleOpenVoidModal} 
        onOpenInquiry={() => setViewMode('inquiry')}
      />
    );
  };

  return (
    <div className="relative min-h-0">
      {renderContent()}
      <LookupModal open={modals.branch} title="เลือกสาขาที่บันทึก" data={branches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={(b: BranchItem) => { setFormData({ ...formData, branch_id: b.id || 0 }); setModalOpen('branch', false); }} onClose={() => setModalOpen('branch', false)} />
      <LookupModal 
        open={modals.chassis} title="ค้นหาข้อมูลรถ" 
        isLoading={isVehiclesLoading}
        data={vehicles.map(v => ({ 
          ...v, 
          brand: v.brand_name, 
          model_desc: v.model_name,
          color: v.color_name,
          license_plate: v.license_plate || '-'
        }))} 
        columns={[
          { key: 'chassis_no', label: 'เลขตัวถัง', width: '180px' }, 
          { key: 'contract_no', label: 'เลขที่สัญญา', width: '150px' },
          { key: 'brand', label: 'ยี่ห้อ / รุ่น' }
        ]} 
        onSelect={(v: any) => { 
          setFormData({ 
            ...formData, 
            chassis_no: v.chassis_no,
            contract_no: v.contract_no || '',
            brand: v.brand_name,
            model_name: v.model_name,
            model_desc: v.model_name,
            color: v.color_name,
            engine_size: String(v.engine_size),
            license_plate: v.license_plate === '-' ? '' : v.license_plate,
            condition: v.condition === 'ใหม่' ? 'รถใหม่' : 'รถมือสอง'
          }); 
          setModalOpen('chassis', false); 
        }} 
        onClose={() => setModalOpen('chassis', false)} 
      />
      <LookupModal open={modals.staff} title="เลือกพนักงาน" data={(employees || []).map(s => ({ ...s, emp_code: s.employee_code, name: `${s.first_name} ${s.last_name}` }))} columns={[{ key: 'emp_code', label: 'รหัส', width: '100px' }, { key: 'name', label: 'ชื่อ' }]} onSelect={(s: any) => { setFormData({ ...formData, staff_id: s.emp_code, staff_name: s.name }); setModalOpen('staff', false); }} onClose={() => setModalOpen('staff', false)} />
      <LookupModal open={modals.mechanic} title="เลือกช่างเทคนิค" data={(employees || []).map(s => ({ ...s, emp_code: s.employee_code, name: `${s.first_name} ${s.last_name}` }))} columns={[{ key: 'emp_code', label: 'รหัส', width: '100px' }, { key: 'name', label: 'ชื่อ' }]} onSelect={(m: any) => { setFormData({ ...formData, mechanic_id: m.emp_code, mechanic_name: m.name }); setModalOpen('mechanic', false); }} onClose={() => setModalOpen('mechanic', false)} />

      <VoidModal 
        open={modals.void} 
        onClose={() => setModalOpen('void', false)} 
        onConfirm={handleConfirmVoid}
        title="ยกเลิกงานซ่อมรถ"
        docNo={items.find(i => i.id === itemToVoid)?.job_no || '--'}
        docType="ใบบันทึกรายการซ่อม/อะไหล่"
        requestedBy={userName}
        voidDate={new Date().toLocaleDateString('th-TH')}
      />
      <ScrollToTop />
      <ActionSpeedDial actions={['export_excel', 'print_form']} onAction={action => {
        if (action === 'print_form') Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
        if (action === 'export_excel') Alert.info('กำลังส่งออกข้อมูล...', 'ระบบกำลังเตรียมไฟล์ Excel');
      }} />
    </div>
  );
};

export default StockRepairPage;
