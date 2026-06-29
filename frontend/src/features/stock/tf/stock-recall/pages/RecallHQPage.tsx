import { usePresence } from '@/regionAPI/presence/hook';
import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';
import { createAuditEntry } from '../../../utils/auditLogger';
import { useStockRecall } from '../hooks/useStockRecall';
import { useSetupBranch as useStockBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import type { Account } from '@/features/auth/types';
import type { RecallVehicle, RecallFormData, RecallHistoryItem } from '../types';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';

import RecallDashboardView from '../components/RecallDashboardView';
import RecallFormView from '../components/RecallFormView';

const today = new Date().toISOString().split('T')[0] ?? '';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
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

  const { data: stockBalances, loadData: fetchStock } = useStVehicleStockBalance();
  const { data: warehouses } = useStWarehouses();
  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: colors } = usePdProductColor();

  // View & Form State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<{ from: string | null; to: string | null; mode: 'all' | 'custom' }>({ from: null, to: null, mode: 'all' });
  const [isNew, setIsNew] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RecallFormData>({ 
    recall_no: '', 
    recall_date: today, 
    from_branch_id: account?.branch_id ? String(account.branch_id) : '', 
    created_by: userName, 
    requested_by: userName,
    remark: '', 
    status: 'hq_requested'
  });

  // Presence
  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  const _presenceDocId = form ? (form.recall_no || 'new-document') : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );

  const [modals, setModals] = useState({ branch: false, staff: false, void: false });
  const [itemToVoid, setItemToVoid] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Vehicle Table State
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
  const generateRecallNo = (_branchId?: string) => {
    return generateDocumentNumber('RCL');
  };

  useEffect(() => { fetchStock(); }, [fetchStock]);

  useEffect(() => {
    if (location.state?.editItem) {
      const item = location.state.editItem;
      setForm({
        recall_no: item.recall_no, recall_date: item.recall_date,
        from_branch_id: String(item.from_branch_id || ''),
        created_by: item.created_by, remark: item.remark || '',
        status: item.status || 'hq_requested',
        cancelled_by: item.cancelled_by, cancelled_date: item.cancelled_date
      });
      setIsNew(false);
      setEditingId(item.id);
      setSelectedIds(new Set((item.vehicles || []).map((v: any) => v.id)));
      window.history.replaceState({}, document.title);
    } else if (!isHistoryPath) {
      setForm({
        recall_no: generateRecallNo(), 
        recall_date: today, 
        from_branch_id: account?.branch_id ? String(account.branch_id) : '',
        created_by: userName, 
        requested_by: userName,
        remark: '', 
        status: 'hq_requested'
      });
      setSelectedIds(new Set());
      setIsNew(true);
      setEditingId(null);
    }
  }, [location.state, isHistoryPath, branches, generateRecallNo]);

  // Map real vehicles based on selected branch
  const vehicles = useMemo(() => {
    if (!form.from_branch_id) return [];
    
    const branchWarehouses = warehouses.filter(w => 
      String((w as any).branch_id) === form.from_branch_id || 
      (w as any).branch_code === branches.find(b => String(b.branch_id) === form.from_branch_id)?.branch_code
    );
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

  // Derived Data
  const filteredHistoryItems = recallHistory.filter(item => {
    const matchesSearch = item.recall_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.from_branch_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    let matchesDate = true;
    if (dateFilterVal.from) matchesDate = matchesDate && item.recall_date >= dateFilterVal.from;
    if (dateFilterVal.to) matchesDate = matchesDate && item.recall_date <= dateFilterVal.to;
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

  // Handlers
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

    await showVehicleConfirmAlert({
      headerFields,
      vehicleList: confirmVehicleList,
      title: 'ตรวจสอบและยืนยันการเรียกเก็บรถเข้าสนญ',
      headerTitle: 'บันทึกข้อมูลเอกสารการเรียกเก็บรถเข้าสำนักงานใหญ่',
    });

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
      action_type: 'CANCEL', module_name: 'stock-recall',
      ref_no: targetNo, performed_by: userName, reason: remark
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

  if (viewMode === 'dashboard') {
    return (
      <RecallDashboardView
        recallHistory={recallHistory}
        filteredHistoryItems={filteredHistoryItems}
        paginatedHistory={paginatedHistory}
        historyPage={historyPage}
        setHistoryPage={setHistoryPage}
        historyPageSize={historyPageSize}
        setHistoryPageSize={setHistoryPageSize}
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        dateFilterVal={dateFilterVal}
        setStatusFilter={setStatusFilter}
        handleFilterChange={handleFilterChange}
        handleResetFilters={handleResetFilters}
        fetchItems={fetchItems}
        scrollRef={scrollRef}
        modals={{ void: modals.void }}
        setModal={(key, open) => setModal(key as any, open)}
        itemToVoid={itemToVoid}
        setItemToVoid={setItemToVoid}
        handleVoid={handleVoid}
        userName={userName}
        today={today}
      />
    );
  }

  return (
    <RecallFormView myPresenceId={presenceMyId}
      form={form}
      setForm={setForm}
      branches={branches}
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
      isNew={isNew}
      editingId={editingId}
      isCancelled={isCancelled}
      isSaving={isSaving}
      modals={modals}
      setModal={setModal}
      handleNewRecall={handleNewRecall}
      handleSave={handleSave}
      handleVoid={handleVoid}
      handleSelectDeadStock={handleSelectDeadStock}
      userName={userName}
      activeUsers={activeUsers}
      scrollRef={scrollRef}
      formatMetaDate={formatMetaDate}
    />
  );
};

export default RecallHQPage;
