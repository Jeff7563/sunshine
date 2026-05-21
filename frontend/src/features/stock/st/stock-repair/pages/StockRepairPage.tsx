import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbTools } from 'react-icons/tb';
import { useStockRepair } from '../hooks/useStockRepair';
<<<<<<< HEAD:frontend/src/features/stock/stock-repair/pages/StockRepairPage.tsx
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
=======
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/pages/StockRepairPage.tsx
import { LookupModal, InquiryButton, ScrollToTop, StickyFormHeader, ActionSpeedDial } from '@/components';
import { VoidModal, VoidInformationBanner } from '../../../components';
import type { StockRepairItem, StockRepairFormData, RepairLineFormData, AuthAccount, RepairStatus } from '../types';
import type { StockBranch } from '../../stock-branch/types';
import { Alert } from '@/utils/sweetalert';
import RepairInfoForm from '../components/RepairInfoForm';
import RepairPartsTable from '../components/RepairPartsTable';
import RepairInquiryView from '../components/RepairInquiryView';
import RepairDashboard from '../components/RepairDashboard';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import { useDocumentGenerator } from '@/features/parameters/setup-number/hooks/useDocumentGenerator';
import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';

const emptyForm: StockRepairFormData = {
  record_no: '', job_no: '', chassis_no: '', brand: '', model_name: '', model_desc: '', sub_model: '', color: '',
  type_code: '', engine_size: '', condition: 'รถใหม่',
  license_plate: '', branch_id: 0, staff_id: '', mechanic_id: '',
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
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';

  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

<<<<<<< HEAD:frontend/src/features/stock/stock-repair/pages/StockRepairPage.tsx
  const { items, pagination, addItem, updateItem, requestCancel, fetchItems } = useStockRepair();
  const { items: branches } = useStockBranch();
=======
  const { items, allItems, pagination, addItem, updateItem, requestCancel, fetchItems } = useStockRepair();
  const { items: branches } = useSetupBranch();
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/pages/StockRepairPage.tsx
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

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'parts'>('info');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'repair_form' | 'inquiry'>('dashboard');
  const [modals, setModals] = useState({ branch: false, chassis: false, staff: false, mechanic: false, jobs: false, void: false });
  const setModalOpen = (key: keyof typeof modals, open: boolean) => setModals(prev => ({ ...prev, [key]: open }));
  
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
      Alert.error('นำเข้าไม่สำเร็จ', 'กรุณาตรวจสอบรูปแบบไฟล์ Excel อีกครั้ง');
    }
  };

  const handleEdit = (item: StockRepairItem) => {
    setEditingId(item.id); setFormData({ ...item });
    setRepairLines((item.repair_items || []).map((l: RepairLineFormData) => ({ ...l })));
    setViewMode('repair_form'); setActiveTab('info');
  };

  const handleSubmit = async () => {
    if (!formData.job_no || !formData.chassis_no) { Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่ JOB และหมายเลขตัวถัง'); return; }
    try {
      if (editingId) { await updateItem(editingId, formData, repairLines); } else { await addItem(formData, repairLines); }
      setViewMode('dashboard'); Alert.success('บันทึกข้อมูลเรียบร้อย');
    } catch (error) {
      const err = error as { message?: string };
      Alert.error('เกิดข้อผิดพลาด', err.message || 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const handleRequestCancel = async (id: number) => {
    const { value: reason, isConfirmed } = await Alert.fire({ title: 'ระบุเหตุผลการยกเลิก', input: 'text', inputLabel: 'เหตุผลการยกเลิกรายการ', inputPlaceholder: 'ระบุเหตุผลที่นี่...', showCancelButton: true, confirmButtonText: 'ยืนยันยกเลิก', cancelButtonText: 'ปิด', inputValidator: v => (!v ? 'กรุณาระบุเหตุผลการยกเลิก' : null) });
    if (isConfirmed && reason) { requestCancel(id, reason); Alert.success('ส่งคำขอยกเลิกเรียบร้อย'); }
  };

  const renderContent = () => {
    if (viewMode === 'inquiry') return <RepairInquiryView onBack={() => setViewMode('dashboard')} />;
    if (viewMode === 'repair_form') return (
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกต้นทุนซ่อม" icon={TbTools}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Repair' }, { label: 'Form', active: true }]}
          onBack={() => setViewMode('dashboard')} onSave={handleSubmit}
          onExit={() => setViewMode('dashboard')} onNew={() => handleNew(false)}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.job_no || '--'} docLabel="เลขที่ JOB" saveLabel="บันทึกงานซ่อม"
          leftActions={
            <InquiryButton title="สอบถามรายการซ่อม"
              columns={[{ key: 'job_no', label: 'เลขที่ JOB', width: '180px' }, { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }, { key: 'record_date', label: 'วันที่บันทึก' }]}
              data={items} onSelect={handleEdit} />
          }
        />
        {formData.current_status === 'cancelled' && (
          <VoidInformationBanner 
            reason={formData.cancel_reason} 
            cancelledBy={formData.cancelled_by || 'System'} 
            createdDate={formData.cancelled_date} 
          />
        )}
        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
          <button type="button" onClick={() => setActiveTab('info')} className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'info' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-2"><TbTools size={18} /> ข้อมูลการซ่อม (Info)</div>
          </button>
          <button type="button" onClick={() => setActiveTab('parts')} className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'parts' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-2">
              <TbTools size={18} /> รายการอะไหล่ (Parts)
              {repairLines.length > 0 && <span className="bg-gray-100 text-gray-500 rounded text-[10px] px-1.5 py-0.5 ml-1">{repairLines.length}</span>}
            </div>
          </button>
          <div className="flex-1" />
          <div className="flex items-center pr-10">
            <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic">{editingId ? `แก้ไข / ${formData.job_no}` : 'รายการใหม่'}</span>
          </div>
        </div>
        <div className="flex-1 min-h-0 bg-transparent p-8">
          {activeTab === 'info' ? (
            <RepairInfoForm 
              formData={formData} 
              setFormData={setFormData} 
              branches={branches} 
              setBranchModalOpen={() => setModalOpen('branch', true)} 
              setStaffModalOpen={() => setModalOpen('staff', true)} 
              setMechanicModalOpen={() => setModalOpen('mechanic', true)} 
              setChassisModalOpen={() => setModalOpen('chassis', true)} 
              userName={userName}
              onImportExcel={handleImportExcel}
            />
          ) : (
            <RepairPartsTable repairLines={repairLines} setRepairLines={setRepairLines} vatRate={formData.vat_rate} />
          )}
        </div>
      </div>
    );
    return (
      <RepairDashboard
        items={allItems} 
        paginatedItems={filteredItems} 
        totalItems={pagination.total}
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter} 
        setStatusFilter={(s) => { setStatusFilter(s); setPage(1); }}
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
          { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, 
          { key: 'license_plate', label: 'เลขทะเบียน' }, 
          { key: 'brand', label: 'ยี่ห้อ / รุ่น' }
        ]} 
        onSelect={(v: any) => { 
          setFormData({ 
            ...formData, 
            chassis_no: v.chassis_no,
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
