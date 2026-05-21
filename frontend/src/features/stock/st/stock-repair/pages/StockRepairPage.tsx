import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbTools } from 'react-icons/tb';
import { useStockRepair } from '../hooks/useStockRepair';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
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
  type_code: '', engine_size: '', condition: 'เธฃเธ–เนเธซเธกเน',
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
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'เนเธญเธ”เธกเธดเธเธฃเธฐเธเธ';

  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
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
      Alert.error('เธเนเธญเธเธดเธ”เธเธฅเธฒเธ”เธเนเธญเธกเธนเธฅเธฃเธ–', vehiclesError);
    }
  }, [vehiclesError]);

  // ๐” Fetch data when filters or pagination change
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
      Alert.success('เธขเธเน€เธฅเธดเธเธฃเธฒเธขเธเธฒเธฃเธชเธณเน€เธฃเนเธ');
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
    else Alert.confirm('เน€เธฃเธดเนเธกเธฃเธฒเธขเธเธฒเธฃเนเธซเธกเน?', 'เธเนเธญเธกเธนเธฅเธ—เธตเนเธเธดเธกเธเนเธเนเธฒเธเนเธงเนเธเธฐเธ–เธนเธเธฅเนเธฒเธเธ—เธฑเนเธเธซเธกเธ”').then(r => { if (r.isConfirmed) reset(); });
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
          item_name: it.item_name || it.detail || 'เธญเธฐเนเธซเธฅเนเธเธณเน€เธเนเธฒ',
          quantity: Number(it.quantity) || 1,
          unit_cost: Number(it.unit_cost || it.price) || 0,
          item_vat: 0,
          total_inc_vat: 0
        }));
        setRepairLines(prev => [...prev, ...lines]);
        setActiveTab('parts');
        Alert.success('เธเธณเน€เธเนเธฒเธชเธณเน€เธฃเนเธ', `เธเธณเน€เธเนเธฒเธเนเธญเธกเธนเธฅเธเธณเธเธงเธ ${lines.length} เธฃเธฒเธขเธเธฒเธฃเน€เธฃเธตเธขเธเธฃเนเธญเธข`);
      }
      e.target.value = '';
    } catch (error) {
      Alert.error('เธเธณเน€เธเนเธฒเนเธกเนเธชเธณเน€เธฃเนเธ', 'เธเธฃเธธเธ“เธฒเธ•เธฃเธงเธเธชเธญเธเธฃเธนเธเนเธเธเนเธเธฅเน Excel เธญเธตเธเธเธฃเธฑเนเธ');
    }
  };

  const handleEdit = (item: StockRepairItem) => {
    setEditingId(item.id); setFormData({ ...item });
    setRepairLines((item.repair_items || []).map((l: RepairLineFormData) => ({ ...l })));
    setViewMode('repair_form'); setActiveTab('info');
  };

  const handleSubmit = async () => {
    if (!formData.job_no || !formData.chassis_no) { Alert.error('เธเนเธญเธกเธนเธฅเนเธกเนเธเธฃเธเธ–เนเธงเธ', 'เธเธฃเธธเธ“เธฒเธฃเธฐเธเธธเน€เธฅเธเธ—เธตเน JOB เนเธฅเธฐเธซเธกเธฒเธขเน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ'); return; }
    try {
      if (editingId) { await updateItem(editingId, formData, repairLines); } else { await addItem(formData, repairLines); }
      setViewMode('dashboard'); Alert.success('เธเธฑเธเธ—เธถเธเธเนเธญเธกเธนเธฅเน€เธฃเธตเธขเธเธฃเนเธญเธข');
    } catch (error) {
      const err = error as { message?: string };
      Alert.error('เน€เธเธดเธ”เธเนเธญเธเธดเธ”เธเธฅเธฒเธ”', err.message || 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเธเนเธญเธกเธนเธฅเนเธ”เน');
    }
  };

  const handleRequestCancel = async (id: number) => {
    const { value: reason, isConfirmed } = await Alert.fire({ title: 'เธฃเธฐเธเธธเน€เธซเธ•เธธเธเธฅเธเธฒเธฃเธขเธเน€เธฅเธดเธ', input: 'text', inputLabel: 'เน€เธซเธ•เธธเธเธฅเธเธฒเธฃเธขเธเน€เธฅเธดเธเธฃเธฒเธขเธเธฒเธฃ', inputPlaceholder: 'เธฃเธฐเธเธธเน€เธซเธ•เธธเธเธฅเธ—เธตเนเธเธตเน...', showCancelButton: true, confirmButtonText: 'เธขเธทเธเธขเธฑเธเธขเธเน€เธฅเธดเธ', cancelButtonText: 'เธเธดเธ”', inputValidator: v => (!v ? 'เธเธฃเธธเธ“เธฒเธฃเธฐเธเธธเน€เธซเธ•เธธเธเธฅเธเธฒเธฃเธขเธเน€เธฅเธดเธ' : null) });
    if (isConfirmed && reason) { requestCancel(id, reason); Alert.success('เธชเนเธเธเธณเธเธญเธขเธเน€เธฅเธดเธเน€เธฃเธตเธขเธเธฃเนเธญเธข'); }
  };

  const renderContent = () => {
    if (viewMode === 'inquiry') return <RepairInquiryView onBack={() => setViewMode('dashboard')} />;
    if (viewMode === 'repair_form') return (
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="เธเธฑเธเธ—เธถเธเธ•เนเธเธ—เธธเธเธเนเธญเธก" icon={TbTools}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Repair' }, { label: 'Form', active: true }]}
          onBack={() => setViewMode('dashboard')} onSave={handleSubmit}
          onExit={() => setViewMode('dashboard')} onNew={() => handleNew(false)}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.job_no || '--'} docLabel="เน€เธฅเธเธ—เธตเน JOB" saveLabel="เธเธฑเธเธ—เธถเธเธเธฒเธเธเนเธญเธก"
          leftActions={
            <InquiryButton title="เธชเธญเธเธ–เธฒเธกเธฃเธฒเธขเธเธฒเธฃเธเนเธญเธก"
              columns={[{ key: 'job_no', label: 'เน€เธฅเธเธ—เธตเน JOB', width: '180px' }, { key: 'chassis_no', label: 'เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ', width: '200px' }, { key: 'brand', label: 'เธขเธตเนเธซเนเธญ' }, { key: 'model_desc', label: 'เธฃเธธเนเธเธฃเธ–' }, { key: 'record_date', label: 'เธงเธฑเธเธ—เธตเนเธเธฑเธเธ—เธถเธ' }]}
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
            <div className="flex items-center gap-2"><TbTools size={18} /> เธเนเธญเธกเธนเธฅเธเธฒเธฃเธเนเธญเธก (Info)</div>
          </button>
          <button type="button" onClick={() => setActiveTab('parts')} className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'parts' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-2">
              <TbTools size={18} /> เธฃเธฒเธขเธเธฒเธฃเธญเธฐเนเธซเธฅเน (Parts)
              {repairLines.length > 0 && <span className="bg-gray-100 text-gray-500 rounded text-[10px] px-1.5 py-0.5 ml-1">{repairLines.length}</span>}
            </div>
          </button>
          <div className="flex-1" />
          <div className="flex items-center pr-10">
            <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic">{editingId ? `เนเธเนเนเธ / ${formData.job_no}` : 'เธฃเธฒเธขเธเธฒเธฃเนเธซเธกเน'}</span>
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
      <LookupModal open={modals.branch} title="เน€เธฅเธทเธญเธเธชเธฒเธเธฒเธ—เธตเนเธเธฑเธเธ—เธถเธ" data={branches} columns={[{ key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' }]} onSelect={(b: BranchItem) => { setFormData({ ...formData, branch_id: b.id || 0 }); setModalOpen('branch', false); }} onClose={() => setModalOpen('branch', false)} />
      <LookupModal 
        open={modals.chassis} title="เธเนเธเธซเธฒเธเนเธญเธกเธนเธฅเธฃเธ–" 
        isLoading={isVehiclesLoading}
        data={vehicles.map(v => ({ 
          ...v, 
          brand: v.brand_name, 
          model_desc: v.model_name,
          color: v.color_name,
          license_plate: v.license_plate || '-'
        }))} 
        columns={[
          { key: 'chassis_no', label: 'เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ', width: '200px' }, 
          { key: 'license_plate', label: 'เน€เธฅเธเธ—เธฐเน€เธเธตเธขเธ' }, 
          { key: 'brand', label: 'เธขเธตเนเธซเนเธญ / เธฃเธธเนเธ' }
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
            condition: v.condition === 'เนเธซเธกเน' ? 'เธฃเธ–เนเธซเธกเน' : 'เธฃเธ–เธกเธทเธญเธชเธญเธ'
          }); 
          setModalOpen('chassis', false); 
        }} 
        onClose={() => setModalOpen('chassis', false)} 
      />
      <LookupModal open={modals.staff} title="เน€เธฅเธทเธญเธเธเธเธฑเธเธเธฒเธ" data={(employees || []).map(s => ({ ...s, emp_code: s.employee_code, name: `${s.first_name} ${s.last_name}` }))} columns={[{ key: 'emp_code', label: 'เธฃเธซเธฑเธช', width: '100px' }, { key: 'name', label: 'เธเธทเนเธญ' }]} onSelect={(s: any) => { setFormData({ ...formData, staff_id: s.emp_code, staff_name: s.name }); setModalOpen('staff', false); }} onClose={() => setModalOpen('staff', false)} />
      <LookupModal open={modals.mechanic} title="เน€เธฅเธทเธญเธเธเนเธฒเธเน€เธ—เธเธเธดเธ" data={(employees || []).map(s => ({ ...s, emp_code: s.employee_code, name: `${s.first_name} ${s.last_name}` }))} columns={[{ key: 'emp_code', label: 'เธฃเธซเธฑเธช', width: '100px' }, { key: 'name', label: 'เธเธทเนเธญ' }]} onSelect={(m: any) => { setFormData({ ...formData, mechanic_id: m.emp_code, mechanic_name: m.name }); setModalOpen('mechanic', false); }} onClose={() => setModalOpen('mechanic', false)} />
      
      <VoidModal 
        open={modals.void} 
        onClose={() => setModalOpen('void', false)} 
        onConfirm={handleConfirmVoid}
        title="เธขเธเน€เธฅเธดเธเธเธฒเธเธเนเธญเธกเธฃเธ–"
        docNo={items.find(i => i.id === itemToVoid)?.job_no || '--'}
        docType="เนเธเธเธฑเธเธ—เธถเธเธฃเธฒเธขเธเธฒเธฃเธเนเธญเธก/เธญเธฐเนเธซเธฅเน"
        requestedBy={userName}
        voidDate={new Date().toLocaleDateString('th-TH')}
      />
      <ScrollToTop />
      <ActionSpeedDial actions={['export_excel', 'print_form']} onAction={action => {
        if (action === 'print_form') Alert.info('เธเธณเธฅเธฑเธเธเธดเธกเธเนเน€เธญเธเธชเธฒเธฃ...', 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเนเธเธฅเนเน€เธเธทเนเธญเธ”เธฒเธงเธเนเนเธซเธฅเธ”');
        if (action === 'export_excel') Alert.info('เธเธณเธฅเธฑเธเธชเนเธเธญเธญเธเธเนเธญเธกเธนเธฅ...', 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเนเธเธฅเน Excel');
      }} />
    </div>
  );
};

export default StockRepairPage;
