import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert } from '@/utils/alerts/sweetalert';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { formatDateTimeThai as formatMetaDate } from '@/utils';
import { createAuditEntry } from '@/utils/audit/auditLogger';
import { useStStockRecall } from '@/regionAPI/st/st_stock_recall/queries';
import type { RecallFormData, RecallHistoryItem, RecallVehicle } from '@/regionAPI/st/st_stock_recall/types';
import { useSetupBranch as useStockBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useDocumentGenerator } from '@/regionAPI/doc/doc_number_setup/useDocumentGenerator';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/queries';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/queries';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';
import type { Account } from '@/regionAPI/auth/types';
import type { ManualVehicleFormData } from '@/regionAPI/st/st_stock_recall/types';
import RecallFormView from '../form/RecallFormView';
import { getStockLoginUserDisplay } from '@/regionAPI/st/st_excel_utils/utils/loginUser';

const today = new Date().toISOString().split('T')[0] ?? '';

export interface StockRecallDraftPayload {
  form: RecallFormData;
  selectedIds: number[];
  manualVehicles: RecallVehicle[];
}

export const STOCK_RECALL_DRAFT_STORAGE_KEY = 'draft_st_stock_recall';

export default function RecallFormContainer() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = getStockLoginUserDisplay(account);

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
  const _presenceUserName = getPresenceUserName(_presenceAccount);
  const _presenceDocId = form ? form.recall_no || 'new-document' : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
    _presenceAccount?.acc_user,
  );

  const [modals, setModals] = useState({ branch: false, void: false });
  const [isSaving, setIsSaving] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [agingSort, setAgingSort] = useState<'asc' | 'desc' | 'none'>('desc');
  const [dateSort, setDateSort] = useState<'asc' | 'desc' | 'none'>('none');
  const [vehiclePage, setVehiclePage] = useState(1);
  const [vehiclePageSize, setVehiclePageSize] = useState(10);
  const [manualVehicles, setManualVehicles] = useState<RecallVehicle[]>([]);
  const [nextManualId, setNextManualId] = useState(-1);

  const generateRecallNo = useCallback(() => generateDocumentNumber('RCL'), [generateDocumentNumber]);

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<StockRecallDraftPayload>(STOCK_RECALL_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!form.from_branch_id) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกสาขาที่ต้องการเรียกเก็บรถก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const branchName = branches.find((b) => String(b.id) === form.from_branch_id)?.og_branch_name || 'สาขา';
    const draftName = `ร่าง: ${form.recall_no || 'ยังไม่มีเลขที่'} - ${branchName} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, {
      form,
      selectedIds: Array.from(selectedIds),
      manualVehicles,
    }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setForm(draft.payload.form);
    setSelectedIds(new Set(draft.payload.selectedIds));
    setManualVehicles(draft.payload.manualVehicles);
    setIsNew(true);
    setEditingId(null);
    Alert.success('สำเร็จ', 'โหลดข้อมูลฉบับร่างเรียบร้อยแล้ว');
  };

  useEffect(() => {
    fetchStock();
  }, [fetchStock]);

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
      return;
    }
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
      setManualVehicles((item.vehicles || []).filter((v) => v.is_manual));
      window.history.replaceState({}, document.title);
    } else {
      setForm({
        recall_no: '',
        recall_date: today,
        from_branch_id: account?.branch_id ? String(account.branch_id) : '',
        created_by: userName,
        requested_by: userName,
        remark: '',
        status: 'hq_requested',
      });
      setSelectedIds(new Set());
      setManualVehicles([]);
      setIsNew(true);
      setEditingId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, branches, account?.branch_id, userName]);

  useEffect(() => {
    if (isNew && !location.state?.editItem) {
      setForm((p) => ({ ...p, created_by: userName, requested_by: userName }));
    }
  }, [userName, isNew, location.state?.editItem]);

  const stockVehicles = useMemo(() => {
    if (!form.from_branch_id) return [];

    const selectedBranchCode = branches.find((b) => String(b.og_branch_id) === form.from_branch_id)?.og_branch_code;
    const branchWarehouses = warehouses.filter(
      (w) =>
        String((w as any).branch_id) === form.from_branch_id ||
        String(w.og_branch_id) === form.from_branch_id ||
        (selectedBranchCode && w.branch_code === selectedBranchCode),
    );
    const branchWarehouseIds = new Set(branchWarehouses.map((w) => w.id));

    const fromApi = stockBalances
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

    return fromApi;
  }, [form.from_branch_id, stockBalances, warehouses, brands, models, colors, branches]);

  const vehicles = useMemo(
    () => [...stockVehicles, ...manualVehicles],
    [stockVehicles, manualVehicles],
  );

  const handleAddManualVehicle = useCallback((data: ManualVehicleFormData) => {
    const trimmed = data.chassis_no.trim();
    if (!trimmed) return;
    const duplicate = vehicles.some((v) => v.chassis_no.toLowerCase() === trimmed.toLowerCase());
    if (duplicate) {
      Alert.warning('เลขตัวถังซ้ำ', 'มีเลขตัวถังนี้ในรายการแล้ว');
      return;
    }
    const manual: RecallVehicle = {
      id: nextManualId,
      chassis_no: trimmed,
      engine_no: data.engine_no || '-',
      license_plate: data.license_plate || '',
      brand_name: data.brand_name || '-',
      model_name: data.model_name || '-',
      color_name: data.color_name || '-',
      warehouse_id: '-',
      warehouse_name: 'นอกระบบ',
      transfer_no: '',
      aging_days: 0,
      stock_status: 'พร้อมขาย',
      status: 'นอกระบบ',
      status_date: today,
      condition: data.condition,
      is_manual: true,
    };
    setManualVehicles((prev) => [...prev, manual]);
    setSelectedIds((prev) => new Set(prev).add(nextManualId));
    setNextManualId((id) => id - 1);
  }, [vehicles, nextManualId]);

  const handleRemoveManualVehicle = useCallback((id: number) => {
    setManualVehicles((prev) => prev.filter((v) => v.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const isCancelled = form.status === 'cancelled';

  const filteredVehicles = vehicles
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
    const uniqueWarehouses = Array.from(
      new Set(selectedList.map((v) => v.warehouse_id).filter((id) => id && id !== '-')),
    ).sort();
    return { count: selectedList.length, avgAging, warehouses: uniqueWarehouses };
  })();

  const setModal = (key: keyof typeof modals, open: boolean) => setModals((prev) => ({ ...prev, [key]: open }));

  const handleNewRecall = () => {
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
    navigate('/stock/recall');
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (!form.recall_no) {
      Alert.warning('กรุณากรอกเลขที่เรียกกลับ');
      return;
    }
    if (!form.from_branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกสาขาที่ต้องการเรียกเก็บรถ');
      return;
    }
    if (selectedIds.size === 0) {
      Alert.warning('ไม่สามารถบันทึกได้', 'กรุณาเลือกอย่างน้อย 1 รายการเพื่อดำเนินการเรียกเก็บรถ');
      return;
    }

    const branchName = branches.find((b) => String(b.id) === form.from_branch_id)?.og_branch_name || 'สาขา';
    const selectedVehicles = vehicles.filter((v) => selectedIds.has(v.id));
    const finalRecallNo = isNew ? generateRecallNo() : form.recall_no;

    try {
      setIsSaving(true);
      Alert.loading('กำลังบันทึกข้อมูล...');

      const data: Omit<RecallHistoryItem, 'id'> = {
        recall_no: finalRecallNo,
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
        ref_no: finalRecallNo,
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
      saveDraft={saveDraft}
      handleVoid={handleVoid}
      handleAddManualVehicle={handleAddManualVehicle}
      handleRemoveManualVehicle={handleRemoveManualVehicle}
      userName={userName}
      activeUsers={activeUsers}
      scrollRef={scrollRef}
      formatMetaDate={formatMetaDate}
    />
  );
}
