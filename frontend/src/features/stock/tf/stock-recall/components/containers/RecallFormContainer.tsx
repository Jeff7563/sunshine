import { usePresence } from '@/regionAPI/presence/hook';
import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { createAuditEntry } from '@/features/stock/utils/auditLogger';
import { useStStockRecall } from '@/regionAPI/st/st_stock_recall/hook';
import type { RecallFormData, RecallHistoryItem, RecallVehicle } from '@/regionAPI/st/st_stock_recall/types';
import { useSetupBranch as useStockBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import type { Account } from '@/features/auth/types';
import RecallFormView from '../form/RecallFormView';

const today = new Date().toISOString().split('T')[0] ?? '';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
};

export default function RecallFormContainer() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account
    ? account.acc_fname
      ? `${account.acc_fname} ${account.acc_lname}`
      : account.display_name || account.acc_user || 'User'
    : 'แอดมินระบบ';

  const { items: branches } = useStockBranch();
  const { addItem, updateItem, requestCancel } = useStStockRecall();
  const { generateDocumentNumber } = useDocumentGenerator();

  const { data: stockBalances, loadData: fetchStock } = useStVehicleStockBalance();
  const { data: warehouses } = useStWarehouses();
  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: colors } = usePdProductColor();

  const [isNew, setIsNew] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RecallFormData>({
    recall_no: '',
    recall_date: today,
    from_branch_id: account?.branch_id ? String(account.branch_id) : '',
    created_by: userName,
    requested_by: userName,
    remark: '',
    status: 'hq_requested',
  });

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount
    ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User'
    : 'User';
  const _presenceDocId = form ? form.recall_no || 'new-document' : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
  );

  const [modals, setModals] = useState({ branch: false, staff: false, void: false });
  const [isSaving, setIsSaving] = useState(false);

  const [whFilter, setWhFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [agingSort, setAgingSort] = useState<'asc' | 'desc' | 'none'>('desc');
  const [dateSort, setDateSort] = useState<'asc' | 'desc' | 'none'>('none');
  const [vehiclePage, setVehiclePage] = useState(1);
  const [vehiclePageSize, setVehiclePageSize] = useState(10);

  const generateRecallNo = useCallback(() => generateDocumentNumber('RCL'), [generateDocumentNumber]);

  useEffect(() => {
    fetchStock();
  }, [fetchStock]);

  useEffect(() => {
    if (location.state?.editItem) {
      const item = location.state.editItem as RecallHistoryItem;
      setForm({
        recall_no: item.recall_no,
        recall_date: item.recall_date,
        from_branch_id: String(item.from_branch_id || ''),
        created_by: item.created_by,
        remark: item.remark || '',
        status: item.status || 'hq_requested',
        cancelled_by: item.cancelled_by,
        cancelled_date: item.cancelled_date,
      });
      setIsNew(false);
      setEditingId(item.id);
      setSelectedIds(new Set((item.vehicles || []).map((v) => v.id)));
      window.history.replaceState({}, document.title);
    } else {
      setForm({
        recall_no: generateRecallNo(),
        recall_date: today,
        from_branch_id: account?.branch_id ? String(account.branch_id) : '',
        created_by: userName,
        requested_by: userName,
        remark: '',
        status: 'hq_requested',
      });
      setSelectedIds(new Set());
      setIsNew(true);
      setEditingId(null);
    }
  }, [location.state, branches, generateRecallNo, account?.branch_id, userName]);

  const vehicles = useMemo(() => {
    if (!form.from_branch_id) return [];

    const branchWarehouses = warehouses.filter(
      (w) =>
        String((w as any).branch_id) === form.from_branch_id ||
        (w as any).branch_code === branches.find((b) => String(b.branch_id) === form.from_branch_id)?.branch_code,
    );
    const branchWarehouseIds = new Set(branchWarehouses.map((w) => w.id));

    return stockBalances
      .filter((s) => branchWarehouseIds.has(s.warehouse_id))
      .map((s) => {
        const brand = brands.find((b) => b.id === (s as any).brand_id);
        const model = models.find((m) => m.id === (s as any).model_id);
        const color = colors.find((c) => c.id === (s as any).color_id);
        const wh = warehouses.find((w) => w.id === s.warehouse_id);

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
          aging_days:
            Math.floor((new Date().getTime() - new Date(s.created_at || '').getTime()) / (1000 * 60 * 60 * 24)) || 0,
          stock_status: s.status as RecallVehicle['stock_status'],
          status: 'มี',
          status_date: (s.updated_at || s.created_at || '').split('T')[0],
          condition: (s as any).condition || 'รถใหม่',
        } as RecallVehicle;
      });
  }, [form.from_branch_id, stockBalances, warehouses, brands, models, colors, branches]);

  const isCancelled = form.status === 'cancelled';

  const filteredVehicles = vehicles
    .filter((v) => whFilter === 'all' || v.warehouse_id === whFilter)
    .filter((v) => {
      if (!vehicleSearch) return true;
      const s = vehicleSearch.toLowerCase();
      return (
        v.chassis_no.toLowerCase().includes(s) ||
        v.engine_no.toLowerCase().includes(s) ||
        v.model_name.toLowerCase().includes(s) ||
        v.license_plate.toLowerCase().includes(s)
      );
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
    const selectedList = vehicles.filter((v) => selectedIds.has(v.id));
    if (selectedList.length === 0) return null;
    const avgAging = Math.round(selectedList.reduce((acc, curr) => acc + curr.aging_days, 0) / selectedList.length);
    const uniqueWarehouses = Array.from(new Set(selectedList.map((v) => v.warehouse_id))).sort();
    return { count: selectedList.length, avgAging, warehouses: uniqueWarehouses };
  })();

  const setModal = (key: keyof typeof modals, open: boolean) => setModals((prev) => ({ ...prev, [key]: open }));

  const handleNewRecall = () => {
    setForm({ recall_no: generateRecallNo(), recall_date: today, from_branch_id: '', created_by: '', remark: '', status: 'hq_requested' });
    setSelectedIds(new Set());
    setIsNew(true);
    setEditingId(null);
    navigate('/stock/recall');
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (!form.recall_no) {
      Alert.warning('กรุณากรอกเลขที่เรียกกลับ');
      return;
    }
    if (!form.from_branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกสาขาต้นทางที่ต้องการเรียกเก็บรถ');
      return;
    }
    if (!form.created_by) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกพนักงานผู้ทำรายการก่อนบันทึก');
      return;
    }
    if (selectedIds.size === 0) {
      Alert.warning('ไม่สามารถบันทึกได้', 'กรุณาเลือกอย่างน้อย 1 รายการเพื่อดำเนินการเรียกเก็บรถ');
      return;
    }

    const branchName = branches.find((b) => String(b.branch_id) === form.from_branch_id)?.branch_name || 'สาขา';
    const selectedVehicles = vehicles.filter((v) => selectedIds.has(v.id));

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
        status: (form.status || 'hq_requested') as RecallHistoryItem['status'],
        remark: form.remark,
        vehicles: selectedVehicles,
      };

      if (isNew) await addItem(data);
      else if (editingId) await updateItem(editingId, data);

      createAuditEntry({
        action_type: isNew ? 'CREATE' : 'UPDATE',
        module_name: 'stock-recall',
        ref_no: form.recall_no,
        performed_by: userName,
        reason: isNew ? `เปิดใบเรียกเก็บรถจำนวน ${selectedVehicles.length} คัน` : 'แก้ไขข้อมูลใบเรียกเก็บ',
      });

      setTimeout(() => {
        Alert.success('บันทึกสำเร็จ', `ดำเนินการเรียกเก็บรถจำนวน ${selectedVehicles.length} คัน เรียบร้อยแล้ว`);
        navigate('/stock/recall/history');
        setIsSaving(false);
      }, 600);
    } catch {
      setIsSaving(false);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleVoid = (remark: string) => {
    requestCancel(form.recall_no, remark, userName);
    createAuditEntry({
      action_type: 'CANCEL',
      module_name: 'stock-recall',
      ref_no: form.recall_no,
      performed_by: userName,
      reason: remark,
    });
    setForm((p) => ({
      ...p,
      status: 'cancelled',
      remark,
      cancelled_by: userName,
      cancelled_date: new Date().toISOString(),
    }));
    Alert.success('ยกเลิกสำเร็จ');
    setModal('void', false);
  };

  const handleSelectDeadStock = () => {
    const deadStockIds = filteredVehicles.filter((v) => v.aging_days >= 180).map((v) => v.id);
    if (deadStockIds.length === 0) {
      Alert.toast('ไม่พบรายการ Dead Stock ในคลังนี้', 'info');
      return;
    }
    setSelectedIds((prev) => {
      const next = new Set(prev);
      deadStockIds.forEach((id) => next.add(id));
      return next;
    });
    Alert.toast(`เลือก Dead Stock จำนวน ${deadStockIds.length} คัน เรียบร้อยแล้ว`, 'success');
  };

  return (
    <RecallFormView
      myPresenceId={presenceMyId}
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
}
