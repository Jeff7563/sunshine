import { usePresence } from '@/regionAPI/presence/hook';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaPlus, FaPencil } from 'react-icons/fa6';
import { TbArrowBackUp, TbCalendarSearch, TbSearch, TbBan, TbRefresh, TbBuildingWarehouse, TbFileDescription, TbClockBolt } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';
import { createAuditEntry } from '../../../utils/auditLogger';
import { DashboardMainTable, LookupModal, ScrollToTop, StickyFormHeader, StepFormLayout, PageTitle } from '@/components';
import { VoidModal, ActionSpeedDial, VoidInformationBanner } from '../../../components';
import { useStockRecall } from '../hooks/useStockRecall';
import { useSetupBranch as useStockBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
// import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import type { Account } from '@/features/auth/types';
import type { RecallVehicle, RecallFormData, RecallHistoryItem } from '../types';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';

import RecallFormHeader from '../components/RecallFormHeader';
import RecallStockTable from '../components/RecallStockTable';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const today = new Date().toISOString().split('T')[0] ?? '';

const formatMetaDate = (dateStr?: string) => {
  

  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

const docStatusBadge = (status: string) => {
  const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase shadow-sm border whitespace-nowrap";
  if (status === 'completed') return <BodyText as="span" className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200 px-4 py-1.5`}>✓ ปิดงาน (HQ)</BodyText>;
  if (status === 'branch_acknowledged') return <BodyText as="span" className={`${base} bg-blue-50 text-blue-600 border-blue-200 px-4 py-1.5`}>สาขารับทราบแล้ว</BodyText>;
  if (status === 'hq_requested') return <BodyText as="span" className={`${base} bg-amber-50 text-amber-600 border-amber-200 px-4 py-1.5`}>HQ เรียกเก็บ</BodyText>;
  return <BodyText as="span" className={`${base} bg-gray-50 text-gray-400 border-gray-200 px-4 py-1.5`}>ยกเลิก</BodyText>;
};

const RecallHQPage = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHistoryPath = location.pathname.endsWith('/history');
  const viewMode = isHistoryPath ? 'dashboard' : 'form';

  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';
  const { items: branches } = useStockBranch();
  const { items: recallHistory, addItem, updateItem, requestCancel, fetchItems } = useStockRecall();
  const { generateDocumentNumber } = useDocumentGenerator();
  // const { data: employees } = useEmployee();

  // ── API State for Vehicles ──────────────────────────────────────────────
  const { data: stockBalances, loadData: fetchStock } = useStVehicleStockBalance();
  const { data: warehouses } = useStWarehouses();
  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: colors } = usePdProductColor();

  // ── View & Form State ──────────────────────────────────────────────────────
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<{ from: string | null; to: string | null; mode: 'all' | 'custom' }>({ from: null, to: null, mode: 'all' });
  const [isNew, setIsNew] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RecallFormData>({ 
    recall_no: '', 
    recall_date: today, 
    from_branch_id: '', 
    created_by: '', 
    remark: '',
    status: 'hq_requested'
  });

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  
  // @ts-expect-error ignore for now
  const _fd = typeof formData !== 'undefined' ? formData : (typeof form !== 'undefined' ? form : null);
  const _presenceDocId = _fd ? (_fd.transfer_no || _fd.receive_id || _fd.recall_no || _fd.id || 'new-document') : 'new-document';

  const { users: activeUsers } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );


  


  const [modals, setModals] = useState({ branch: false, staff: false, void: false });
  const [itemToVoid, setItemToVoid] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // ── Vehicle Table State ────────────────────────────────────────────────────
  const [whFilter, setWhFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [agingSort, setAgingSort] = useState<'asc' | 'desc' | 'none'>('desc');
  const [dateSort, setDateSort] = useState<'asc' | 'desc' | 'none'>('none');
  const [vehiclePage, setVehiclePage] = useState(1);
  const [vehiclePageSize, setVehiclePageSize] = useState(10);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);

  // ── Helper to generate document number ──
  const generateRecallNo = (branchId?: string) => {
    const fromBranch = branches.find(b => String(b.branch_id) === (branchId || form.from_branch_id));
    const branchCode = fromBranch?.branch_code || 'B01';
    return generateDocumentNumber('RCL', branchCode);
  };

  // ── Effects ────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchStock();
  }, [fetchStock]);

  useEffect(() => {
    if (location.state?.editItem) {
      const item = location.state.editItem;
      setForm({
        recall_no: item.recall_no,
        recall_date: item.recall_date,
        from_branch_id: String(item.from_branch_id || ''),
        created_by: item.created_by,
        remark: item.remark || '',
        status: item.status || 'hq_requested',
        cancelled_by: item.cancelled_by,
        cancelled_date: item.cancelled_date
      });
      setIsNew(false);
      setEditingId(item.id);
      
      const savedIds = new Set<number>((item.vehicles || []).map((v: any) => v.id));
      setSelectedIds(savedIds);
      
      window.history.replaceState({}, document.title);
    } else if (!isHistoryPath) {
      setForm({
        recall_no: generateRecallNo(),
        recall_date: today,
        from_branch_id: '',
        created_by: '',
        remark: '',
        status: 'hq_requested'
      });
      setSelectedIds(new Set());
      setIsNew(true);
      setEditingId(null);
    }
  }, [location.state, isHistoryPath, branches]);

  // Map real vehicles based on selected branch
  const vehicles = useMemo(() => {
    if (!form.from_branch_id) return [];
    
    // Get warehouses for the selected branch
    const branchWarehouses = warehouses.filter(w => String((w as any).branch_id) === form.from_branch_id || (w as any).branch_code === branches.find(b => String(b.branch_id) === form.from_branch_id)?.branch_code);
    const branchWarehouseIds = new Set(branchWarehouses.map(w => w.id));

    return stockBalances
      .filter(s => branchWarehouseIds.has(s.warehouse_id))
      .map(s => {
        const brand = brands.find(b => b.id === (s as any).brand_id);
        const model = models.find(m => m.id === (s as any).model_id);
        const color = colors.find(c => c.id === (s as any).color_id);
        const wh = warehouses.find(w => w.id === s.warehouse_id);

        return {
          id: s.st_vehicle_stock_balance_id,
          chassis_no: s.chassis_number || 'N/A',
          engine_no: s.engine_number || 'N/A',
          license_plate: (s as any).license_plate || '',
          brand_name: brand?.name || 'Unknown',
          model_name: model?.name || 'Unknown',
          color_name: color?.name || '-',
          warehouse_id: wh?.warehouse_code || String(s.warehouse_id),
          warehouse_name: wh?.warehouse_name || 'Unknown',
          transfer_no: '',
          aging_days: Math.floor((new Date().getTime() - new Date(s.created_at || '').getTime()) / (1000 * 60 * 60 * 24)) || 0,
          stock_status: s.status as any,
          status: 'มี',
          status_date: (s.updated_at || s.created_at || '').split('T')[0],
          condition: (s as any).condition || 'รถใหม่',
        } as RecallVehicle;
      });
  }, [form.from_branch_id, stockBalances, warehouses, brands, models, colors, branches]);

  const isCancelled = form.status === 'cancelled';

  // ── Derived Data ───────────────────────────────────────────────────────────
  const filteredHistoryItems = recallHistory.filter(item => {
    const matchesSearch = item.recall_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.from_branch_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    let matchesDate = true;
    if (dateFilterVal.from) {
      matchesDate = matchesDate && item.recall_date >= dateFilterVal.from;
    }
    if (dateFilterVal.to) {
      matchesDate = matchesDate && item.recall_date <= dateFilterVal.to;
    }
    return matchesSearch && matchesStatus && matchesDate;
  });

  const paginatedHistory = filteredHistoryItems.slice((historyPage - 1) * historyPageSize, historyPage * historyPageSize);

  const filteredVehicles = vehicles
    .filter(v => whFilter === 'all' || v.warehouse_id === whFilter)
    .filter(v => {
      if (!vehicleSearch) return true;
      const s = vehicleSearch.toLowerCase();
      return v.chassis_no.toLowerCase().includes(s) || v.engine_no.toLowerCase().includes(s) ||
        v.model_name.toLowerCase().includes(s) || v.license_plate.toLowerCase().includes(s);
    })
    .sort((a, b) => {
      if (agingSort !== 'none') return agingSort === 'asc' ? a.aging_days - b.aging_days : b.aging_days - a.aging_days;
      if (dateSort !== 'none') {
        const diff = new Date(a.status_date).getTime() - new Date(b.status_date).getTime();
        return dateSort === 'asc' ? diff : -diff;
      }
      return 0;
    });

  const paginatedVehicles = filteredVehicles.slice((vehiclePage - 1) * vehiclePageSize, vehiclePage * vehiclePageSize);

  const selectionSummary = (() => {
    const selectedList = vehicles.filter(v => selectedIds.has(v.id));
    if (selectedList.length === 0) return null;
    const avgAging = Math.round(selectedList.reduce((acc, curr) => acc + curr.aging_days, 0) / selectedList.length);
    const uniqueWarehouses = Array.from(new Set(selectedList.map(v => v.warehouse_id))).sort();
    return { count: selectedList.length, avgAging, warehouses: uniqueWarehouses };
  })();

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleFilterChange = (changes: Partial<SalesDashboardFilters>) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.status !== undefined) setStatusFilter(changes.status);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        ...dateFilterVal,
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
        mode: 'custom'
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilterVal({ from: null, to: null, mode: 'all' });
  };

  const setModal = (key: keyof typeof modals, open: boolean) => setModals(prev => ({ ...prev, [key]: open }));

  const handleNewRecall = () => {
    setForm({ recall_no: generateRecallNo(''), recall_date: today, from_branch_id: '', created_by: '', remark: '', status: 'hq_requested' });
    setSelectedIds(new Set());
    setIsNew(true); 
    setEditingId(null);
    navigate('/stock/recall');
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (!form.recall_no) { Alert.warning('กรุณากรอกเลขที่เรียกกลับ'); return; }
    if (!form.from_branch_id) { Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกสาขาต้นทางที่ต้องการเรียกเก็บรถ'); return; }
    if (!form.created_by) { Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกพนักงานผู้ทำรายการก่อนบันทึก'); return; }
    if (selectedIds.size === 0) { Alert.warning('ไม่สามารถบันทึกได้', 'กรุณาเลือกอย่างน้อย 1 รายการเพื่อดำเนินการเรียกเก็บรถ'); return; }

    const branchName = branches.find(b => String(b.branch_id) === form.from_branch_id)?.branch_name || 'สาขา';
    const selectedVehicles = vehicles.filter(v => selectedIds.has(v.id));

    const headerFields = [
      { label: 'เลขที่ใบเรียกเก็บ', value: form.recall_no || '-' },
      { label: 'วันที่เรียกเก็บ', value: form.recall_date || '-' },
      { label: 'สาขาที่เรียกคืน', value: branchName },
      { label: 'ผู้ทำรายการ', value: form.created_by || '-' },
      { label: 'หมายเหตุ', value: form.remark || '-', fullWidth: true },
    ];

    const confirmVehicleList = selectedVehicles.map(v => ({
      brand: v.brand_name || 'HONDA',
      model_desc: v.model_name || '-',
      chassis_no: v.chassis_no,
      engine_no: v.engine_no,
      color: v.color_name,
      engine_size: (v as any).engine_size || '-',
      license_plate: v.license_plate || '-',
      location: v.warehouse_name || '-',
      remark: `อายุ: ${v.aging_days} วัน`,
    }));

    (await showVehicleConfirmAlert({
      headerFields,
      vehicleList: confirmVehicleList,
      title: 'ตรวจสอบและยืนยันการเรียกรถคืน',
      headerTitle: 'บันทึกข้อมูลเอกสารการเรียกรถคืนเข้าสำนักงานใหญ่',
    })) as any;

    // if (!confirmResult.isConfirmed) return;

    try {
      setIsSaving(true);
      Alert.loading('กำลังบันทึกข้อมูล...');

      const data: Omit<RecallHistoryItem, 'id'> = {
        recall_no: form.recall_no,
        recall_date: form.recall_date,
        from_branch_id: form.from_branch_id,
        from_branch_name: branchName,
        created_by: form.created_by || userName,
        total_vehicles: selectedVehicles.length,
        status: (form.status || 'hq_requested') as any,
        remark: form.remark,
        vehicles: selectedVehicles
      };

      if (isNew) await addItem(data);
      else if (editingId) await updateItem(editingId, data);

      createAuditEntry({
        action_type: isNew ? 'CREATE' : 'UPDATE',
        module_name: 'stock-recall',
        ref_no: form.recall_no,
        performed_by: userName,
        reason: isNew ? `เปิดใบเรียกเก็บรถจำนวน ${selectedVehicles.length} คัน` : 'แก้ไขข้อมูลใบเรียกเก็บ'
      });

      setTimeout(() => {
        Alert.success('บันทึกสำเร็จ', `ดำเนินการเรียกเก็บรถจำนวน ${selectedVehicles.length} คัน เรียบร้อยแล้ว`);
        navigate('/stock/recall/history');
        setIsSaving(false);
      }, 600);
    } catch (error) {
      setIsSaving(false);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleVoid = (remark: string) => {
    const targetNo = itemToVoid || form.recall_no;
    requestCancel(targetNo, remark, userName);
    createAuditEntry({
      action_type: 'CANCEL',
      module_name: 'stock-recall',
      ref_no: targetNo,
      performed_by: userName,
      reason: remark
    });
    if (form.recall_no === targetNo) {
      setForm(p => ({ ...p, status: 'cancelled', remark, cancelled_by: userName, cancelled_date: new Date().toISOString() }));
    }
    Alert.success('ยกเลิกสำเร็จ'); 
    setModal('void', false);
    setItemToVoid(null);
  };

  const handleSelectDeadStock = () => {
    const deadStockIds = filteredVehicles.filter(v => v.aging_days >= 180).map(v => v.id);
    if (deadStockIds.length === 0) { Alert.toast('ไม่พบรายการ Dead Stock ในคลังนี้', 'info'); return; }
    setSelectedIds(prev => { const next = new Set(prev); deadStockIds.forEach(id => next.add(id)); return next; });
    Alert.toast(`เลือก Dead Stock จำนวน ${deadStockIds.length} คัน เรียบร้อยแล้ว`, 'success');
  };

  // ── DASHBOARD VIEW ─────────────────────────────────────────────────────────
  if (viewMode === 'dashboard') {
    const totalVehicles = recallHistory.reduce((sum: number, item: RecallHistoryItem) => sum + (item.total_vehicles || 0), 0);
    const filters: SalesDashboardFilters = {
      searchTerm: searchTerm,
      dateFrom: dateFilterVal.from || '',
      dateTo: dateFilterVal.to || '',
      branch: 'all',
      documentType: 'all',
      vehicleType: 'all',
      vehicleCondition: 'all',
      source: 'all',
      status: statusFilter as any,
      openForSale: 'all'
    };
  return (
      <div className="space-y-6 p-8 relative min-h-0 bg-white">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
          <div>
            <div className="flex items-center gap-2">
              <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">ประวัติการเรียกรถคืน</SectionTitle>
              <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Stock Recall</BodyText>
            </div>
            <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองบิลเรียกรถคืนเข้าสำนักงานใหญ่ทั้งหมด</BodyText>
          </div>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => fetchItems()}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
            >
              <TbRefresh className="h-4 w-4" />
              รีเฟรชข้อมูล
            </button>
          </div>
        </header>

        {/* Dashboard Filter Cards */}
        <section aria-labelledby="stock-dashboard-summary-heading" className="space-y-4">
          <SectionTitle as="h2" id="stock-dashboard-summary-heading" className="sr-only">Stock dashboard summary</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
              <MetricCard icon={<TbBuildingWarehouse size={20} />} title="รถเรียกเก็บทั้งหมด" value={`${totalVehicles} คัน`} trend="ตรวจสอบความถูกต้องและสภาพรถ" trendUp={true} />
            </div>
            <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
              <MetricCard icon={<TbFileDescription size={20} />} title="ใบเรียกเก็บทั้งหมด" value={`${recallHistory.length} รายการ`} trend="รอตรวจสอบหรือประมวลผล" trendUp={false} />
            </div>
            <div onClick={() => setStatusFilter('completed')} className={`cursor-pointer transition-all ${statusFilter === 'completed' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
              <MetricCard icon={<TbCalendarSearch size={20} />} title="เสร็จสิ้นแล้ว" value={`${recallHistory.filter(i => i.status === 'completed').length} รายการ`} trend="เรียกคืนเข้าสต็อกเรียบร้อย" trendUp={true} />
            </div>
            <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
              <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`${recallHistory.filter(i => i.status === 'cancelled').length} รายการ`} trend="รายการที่ไม่ใช้งาน" trendUp={false} />
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-4">
          {/* Filter Panel */}
          <FilterPanel
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            hideSource={true}
            hideOpenForSale={true}
            customDocumentOptions={['ใบเรียกเก็บรถ', 'อื่นๆ']}
            customStatusOptions={[
              { value: 'all', label: 'ทั้งหมด' },
              { value: 'hq_requested', label: 'HQ เรียกเก็บ' },
              { value: 'branch_acknowledged', label: 'สาขารับทราบแล้ว' },
              { value: 'completed', label: 'ปิดงาน (HQ)' },
              { value: 'cancelled', label: 'ยกเลิก' },
            ]}
            searchPlaceholder="ค้นหาเลขที่ใบเรียกเก็บ..."
          />

          <div className="w-full">
            <section aria-labelledby="stock-dashboard-table-heading">
              <SectionTitle as="h2" id="stock-dashboard-table-heading" className="sr-only">Stock dashboard table</SectionTitle>
              <DashboardMainTable
                title="รายการประวัติการเรียกเก็บรถ"
                subtitle={`Total: ${recallHistory.length} Transactions | ${totalVehicles} Vehicles`}
                icon={TbArrowBackUp}
                isWhiteHeader={true}
                data={paginatedHistory}
                onRowClick={(item: RecallHistoryItem) => navigate('/stock/recall', { state: { editItem: item } })}
                rowClassName={(item: RecallHistoryItem) => 
                  item.status === 'cancelled' 
                    ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' 
                    : ''
                }
                columns={[
                  { 
                    header: 'เลขที่ใบเรียกเก็บ', 
                    key: 'recall_no', 
                    width: '15%', 
                    headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                    render: (item) => <BodyText as="span" className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>{item.recall_no}</BodyText> 
                  },
                  { 
                    header: 'วันที่เรียกเก็บ', 
                    key: 'recall_date', 
                    width: '15%', 
                    headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">{item.recall_date}</BodyText> 
                  },
                  { 
                    header: 'สาขาต้นทาง', 
                    key: 'from_branch_name', 
                    width: '25%', 
                    headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{item.from_branch_name}</BodyText> 
                  },
                  { 
                    header: 'ผู้ทำรายการ', 
                    width: '20%', 
                    headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                    render: (item) => (
                      <div className="flex flex-col">
                        <BodyText as="span" className={`text-sm font-medium ${item.status === 'cancelled' ? 'text-gray-400' : 'text-gray-950'}`}>{item.created_by}</BodyText>
                        <BodyText as="span" className="text-xs font-medium text-gray-400 uppercase">STAFF</BodyText>
                      </div>
                    ) 
                  },
                  { 
                    header: 'จำนวนรถ', 
                    align: 'center', 
                    width: '10%', 
                    headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                    render: (item) => <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap">{item.total_vehicles} คัน</BodyText> 
                  },
                  { 
                    header: 'สถานะ', 
                    align: 'center', 
                    width: '10%', 
                    headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                    render: (item) => docStatusBadge(item.status) 
                  },
                  {
                    header: 'เครื่องมือ', 
                    align: 'center', 
                    width: '10%', 
                    headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
                    render: (item) => (
                      <div className="flex justify-center gap-2 transition-all">
                        <button 
                          onClick={e => { e.stopPropagation(); navigate('/stock/recall', { state: { editItem: item } }); }} 
                          className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md`}
                          title={item.status === 'cancelled' ? 'ดูรายละเอียด (ยกเลิกแล้ว)' : 'แก้ไข/ดูข้อมูล'}
                        >
                          {item.status === 'cancelled' ? (
                            <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                          ) : (
                            <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                          )}
                        </button>
                        {item.status !== 'cancelled' && (
                          <button 
                            onClick={e => { e.stopPropagation(); setItemToVoid(item.recall_no); setModal('void', true); }} 
                            className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50 hover:shadow-lg transition-all group/btn" 
                            title="ปิดใบเรียกเก็บ (Void)"
                          >
                            <TbBan className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        )}
                      </div>
                    )
                  }
                ]}
                pagination={{ 
                  currentPage: historyPage, 
                  totalItems: filteredHistoryItems.length, 
                  pageSize: historyPageSize, 
                  onPageChange: setHistoryPage, 
                  onPageSizeChange: size => { 
                    setHistoryPageSize(size); 
                    setHistoryPage(1); 
                  } 
                }}
              />
            </section>
          </div>
        </div>

        <VoidModal open={modals.void} onClose={() => { setModal('void', false); setItemToVoid(null); }} onConfirm={handleVoid} docNo={itemToVoid || ''} docType="ใบเรียกเก็บรถ" title="ปิดใบเรียกเก็บ" requestedBy={userName} voidDate={today} />
        <ScrollToTop containerRef={scrollRef} />
        <ActionSpeedDial onAction={action => Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์')} />
      </div>
    );
  }

  // ── FORM VIEW ──────────────────────────────────────────────────────────────
  const stepItems = [
    {
      id: 'info',
      title: 'ข้อมูลเอกสารและรถที่เรียกเก็บ',
      subtitle: `เรียกเก็บ ${selectedIds.size} คัน`,
      isActive: true,
    }
  ];

  const tools = (
    <div className="space-y-3">
      {/* Search or Add action could go here */}
      {!isCancelled && (
        <button
          type="button"
          onClick={handleNewRecall}
          className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-primary-text transition-colors">
              <FaPlus size={16} />
            </div>
            <div>
              <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">เพิ่มรายการใหม่</BodyText>
              <BodyText as="p" className="text-[11px] text-zinc-500">สร้างใบเรียกเก็บใหม่</BodyText>
            </div>
          </div>
        </button>
      )}

      {!isCancelled && (
        <button
          type="button"
          onClick={handleSelectDeadStock}
          className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-red-500 hover:bg-red-50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-colors">
              <TbClockBolt size={18} />
            </div>
            <div>
              <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-red-700">เลือก Dead Stock</BodyText>
              <BodyText as="p" className="text-[11px] text-zinc-500">เลือกที่มีอายุ 180+ วัน</BodyText>
            </div>
          </div>
        </button>
      )}

      {selectedIds.size > 0 && !isCancelled && (
        <button
          type="button"
          onClick={() => setSelectedIds(new Set())}
          className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-amber-500 hover:bg-amber-50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <TbBan size={18} />
            </div>
            <div>
              <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-amber-700">ล้างการเลือก</BodyText>
              <BodyText as="p" className="text-[11px] text-zinc-500">ยกเลิกการเลือกรถทั้งหมด</BodyText>
            </div>
          </div>
        </button>
      )}
    </div>
  );
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white">
      <StepFormLayout
        header={
          <StickyFormHeader onCancel={() => navigate('/stock/recall/history')} activeUsers={activeUsers} newLabel="เพิ่มรายการใหม่" onNew={() => window.location.reload()}
            title="เรียกเก็บรถเข้าสำนักงานใหญ่"
            icon={TbArrowBackUp}
            onBack={() => navigate('/stock/recall/history')} 
            onSave={isCancelled ? undefined : handleSave} 
            onVoid={(!isNew && !isCancelled) ? () => setModal('void', true) : undefined}
            voidLabel="ปิดใบเรียกเก็บ"
            isNew={isNew}
            recorderName={form.created_by || userName || '-'}
            recordDate={formatMetaDate(form.recall_date) || '-'}
            docNo={form.recall_no || '--'}
            docLabel="Recall No."
            saveLabel="บันทึกใบเรียกเก็บ"
            topOffset="top-20"
          />
        }
        steps={stepItems}
        tools={tools}
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-800">
              <TbArrowBackUp className="text-primary-500 w-6 h-6" /> 
              <PageTitle>ข้อมูลใบเรียกเก็บและรายการรถ</PageTitle>
            </div>
            <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
              {editingId ? `View Mode / ${form.recall_no}` : 'รายการใหม่'}
            </BodyText>
          </div>

          <div className="p-6">
            {isCancelled && (
              <div className="mb-6">
                <VoidInformationBanner reason={form.remark} cancelledBy={form.cancelled_by || 'System'} recordDate={form.cancelled_date} />
              </div>
            )}

            <div className="space-y-6">
              <RecallFormHeader
                form={form}
                setForm={setForm}
                branches={branches}
                selectedIdsSize={selectedIds.size}
                isReadOnly={isCancelled}
                onOpenBranchModal={() => setModal('branch', true)}
                onOpenStaffModal={() => setModal('staff', true)}
              />
              
              <div className="border-t border-slate-100 pt-6">
                <SectionTitle as="h3" className="text-gray-800 font-bold mb-4">เลือกรายการรถที่ต้องการเรียกเก็บ</SectionTitle>
                <RecallStockTable
                  vehicles={vehicles}
                  filteredVehicles={filteredVehicles}
                  paginatedVehicles={paginatedVehicles}
                  selectedIds={selectedIds}
                  setSelectedIds={setSelectedIds}
                  selectionSummary={selectionSummary}
                  whFilter={whFilter}
                  setWhFilter={setWhFilter}
                  vehicleSearch={vehicleSearch}
                  setVehicleSearch={setVehicleSearch}
                  agingSort={agingSort}
                  setAgingSort={setAgingSort}
                  dateSort={dateSort}
                  setDateSort={setDateSort}
                  vehiclePage={vehiclePage}
                  setVehiclePage={setVehiclePage}
                  vehiclePageSize={vehiclePageSize}
                  setVehiclePageSize={setVehiclePageSize}
                  isReadOnly={isCancelled}
                  onConfirmSelection={handleSave}
                />
              </div>
            </div>
          </div>
        </div>
      </StepFormLayout>

      <LookupModal open={modals.branch} title="เลือกสาขา" data={branches.map((b: any) => ({ ...b, label: `${b.branch_code} - ${b.branch_name}` }))} columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={(b: any) => { setForm(p => ({ ...p, from_branch_id: String(b.branch_id) })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      {/* <LookupModal open={modals.staff} title="เลือกพนักงาน" data={(employees || []).map(s => ({ ...s, display_name: `${s.first_name} ${s.last_name}`, label: `${s.employee_code} - ${s.first_name} ${s.last_name}` }))} columns={[{ key: 'employee_code', label: 'รหัสพนักงาน' }, { key: 'display_name', label: 'ชื่อ-นามสกุล' }]} onSelect={(s: any) => { setForm(p => ({ ...p, created_by: `${s.employee_code} - ${s.display_name}` })); setModal('staff', false); }} onClose={() => setModal('staff', false)} /> */}
      <VoidModal open={modals.void} onClose={() => { setModal('void', false); setItemToVoid(null); }} onConfirm={handleVoid} docNo={itemToVoid || form.recall_no} docType="ใบเรียกเก็บรถ" title="ปิดใบเรียกเก็บ" requestedBy={userName} voidDate={today} />
      <ScrollToTop containerRef={scrollRef} />
      <ActionSpeedDial onAction={action => Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์')} />
    </div>
  );
};

export default RecallHQPage;
