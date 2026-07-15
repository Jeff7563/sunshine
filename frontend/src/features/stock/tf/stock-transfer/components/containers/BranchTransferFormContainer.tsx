import { StepFormLayout, LookupModal, ScrollToTop, InquiryButton } from '@/components';
import { StockStickyFormHeader, VoidInformationBanner, RecordCreatorInfo, VoidModal, STOCK_TOOLS_CATALOG } from '@/features/stock/components';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { Alert } from '@/utils/alerts/sweetalert';
import { formatDateTimeThai as formatMetaDate } from '@/utils';
import VehicleSelectionModal from '@/components/forms/VehicleSelectionModal';
import { TbArrowsTransferDown, TbBuildingWarehouse, TbArrowsLeftRight } from 'react-icons/tb';
import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/queries';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { useTransferForm } from '@/regionAPI/st/st_stock_transfer/hooks/transferFormState';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/queries';
import { useStStockRecall } from '@/regionAPI/st/st_stock_recall/queries';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';
import { getStockLoginUserDisplay } from '@/regionAPI/st/st_excel_utils/utils/loginUser';
import type { TransferBranchFormData, TransferVehicle, StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import TransferHeaderForm from '../form/TransferHeaderForm';
import WarehouseTransferHeaderForm from '../form/WarehouseTransferHeaderForm';
import TransferBranchVehicleTable from '../form/TransferBranchVehicleTable';
import TransferAddVehicleModal from '../modals/TransferAddVehicleModal';
import {
  type BranchTransferVehicleRow,
  loadRecallVehiclesForTransfer,
  mapMasterToAdded,
  buildBranchTransferVehicles,
} from '@/regionAPI/st/st_stock_transfer/utils/transferVehicleMappers';
import { BodyText } from '@/components/data-display/Typography';
import { recallDocumentStatusLabel } from '@/regionAPI/st/st_stock_recall/utils/recallHistoryUtils';
import type { WarehouseRecord } from '@/regionAPI/st/st_warehouses/types';

const BRANCH_LOOKUP_COLUMNS = [
  { key: 'branch_code', label: 'รหัสสาขา' },
  { key: 'branch_name', label: 'ชื่อสาขา' },
];

const WAREHOUSE_LOOKUP_COLUMNS = [
  { key: 'warehouse_code', label: 'รหัสคลัง' },
  { key: 'warehouse_name', label: 'ชื่อคลัง' },
];

const RECALL_LOOKUP_COLUMNS = [
  { key: 'recall_no', label: 'เลขที่ใบเรียกเก็บ' },
  { key: 'recall_date', label: 'วันที่เรียกเก็บ' },
  { key: 'from_branch_name', label: 'สาขาที่เรียกเก็บ' },
  { key: 'status', label: 'สถานะ' },
];

const filterWarehousesByBranch = <T extends WarehouseRecord & { branch_code?: string }>(warehouses: T[], branchId: number, branchCode?: string) =>
  warehouses.filter((w) => w.is_active && (branchId === 0 || w.og_branch_id === branchId || (branchCode && w.branch_code === branchCode)));

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferBranchFormData = {
  transfer_date: today, transfer_no: '', recall_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', receiver_staff_id: '', approver_id: '', approved_date: '',
  carrier_id1: '', carrier_id2: '', remark: '',
  created_by: '', created_date: '',
};

type BranchTransferFormData = TransferBranchFormData & {
  transfer_type?: 'branch' | 'warehouse' | 'receiving' | 'approval';
  status?: string;
  cancelled_by?: string;
  cancelled_date?: string;
};

export interface BranchTransferDraftPayload {
  formData: BranchTransferFormData;
  recallVehicles: BranchTransferVehicleRow[];
  addedVehicles: BranchTransferVehicleRow[];
  selectedVehicleIds: number[];
}

export const BRANCH_TRANSFER_DRAFT_STORAGE_KEY = 'draft_st_branch_transfer';

const BranchTransferFormContainer = () => {
  const [searchParams] = useSearchParams();
  const auth = useAuth();
  const account = auth?.account;
  const userName = getStockLoginUserDisplay(account ?? null);
  const { items: branches } = useSetupBranch();
  const { items: warehousesRaw } = useSetupWarehouse();
  const warehouses = warehousesRaw.map((w) => ({ ...w, id: w.st_warehouses_id }));
  const { items: savedItems, addItem, updateItem } = useStStockTransfer();
  const { items: recallItems } = useStStockRecall();
  const { vehicles } = useVehicleMaster();

  const transferInquiryData = useMemo(() => {
    return savedItems
      .filter((item) => item.transfer_type === 'branch')
      .map((item) => ({
        id: item.id,
        transfer_no: item.transfer_no,
        transfer_date: item.transfer_date,
        from_branch_name:
          item.from_branch_name ||
          branches.find((b) => b.id === item.from_branch_id)?.og_branch_name ||
          '-',
        to_branch_name:
          item.to_branch_name ||
          branches.find((b) => b.id === item.to_branch_id)?.og_branch_name ||
          '-',
        status: item.status,
      }));
  }, [savedItems, branches]);

  const [viewMode, setViewMode] = useState<'form'>('form');
  const { formData, modals, setModal, handleInputChange, resetForm, confirmReset, editingId, setEditingId, setFormData } = useTransferForm<BranchTransferFormData, Record<string, boolean>>(emptyForm, {
    fromBranch: false, fromWarehouse: false, toBranch: false, toWarehouse: false,
    staff: false, approver: false, recall: false, carrier: false, void: false,
  });

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = getPresenceUserName(_presenceAccount);

  const _fd = typeof formData !== 'undefined' ? formData : null;
  const _presenceDocId = _fd ? ((_fd as BranchTransferFormData).transfer_no || (_fd as { receive_id?: string }).receive_id || (_fd as { recall_no?: string }).recall_no || (_fd as { id?: string }).id || 'new-document') : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
    _presenceAccount?.acc_user,
  );

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: viewMode === 'form' && Boolean(formData.transfer_no || editingId),
    onConfirmLeave: () => {
      setViewMode('form');
      resetForm({ ...emptyForm });
      setRecallVehicles([]);
      setAddedVehicles([]);
      setSelectedVehicleIds(new Set());
    },
    backUrl: '/stock/transfer/history'
  });
  const [recallVehicles, setRecallVehicles] = useState<BranchTransferVehicleRow[]>([]);
  const [addedVehicles, setAddedVehicles] = useState<BranchTransferVehicleRow[]>([]);
  const [addVehicleModalOpen, setAddVehicleModalOpen] = useState(false);
  const [selectedVehicleIds, setSelectedVehicleIds] = useState<Set<number>>(new Set());
  const prevFromBranchRef = useRef(formData.from_branch_id);
  const prevRecallNoRef = useRef(formData.recall_no);

  const allVehicles = useMemo(
    () => [...recallVehicles, ...addedVehicles],
    [recallVehicles, addedVehicles],
  );

  const selectedVehicles = useMemo(
    () => allVehicles.filter((v) => selectedVehicleIds.has(Number(v.id))),
    [allVehicles, selectedVehicleIds],
  );

  const prevAllVehicleIdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const currentIds = new Set(allVehicles.map((v) => Number(v.id)));
    setSelectedVehicleIds((prev) => {
      const next = new Set<number>();
      for (const id of prev) {
        const nid = Number(id);
        if (currentIds.has(nid)) next.add(nid);
      }
      for (const id of currentIds) {
        if (!prevAllVehicleIdsRef.current.has(id)) next.add(id);
      }
      return next;
    });
    prevAllVehicleIdsRef.current = currentIds;
  }, [allVehicles]);

  const syncFromWarehouseId = useCallback(
    (vehicles: BranchTransferVehicleRow[]) => {
      const whIds = new Set(
        vehicles
          .map((v) => Number((v as { warehouse_id?: number }).warehouse_id || v.from_warehouse_id))
          .filter((id) => !Number.isNaN(id) && id > 0),
      );
      if (whIds.size === 1) {
        handleInputChange('from_warehouse_id', Array.from(whIds)[0]!);
      } else if (whIds.size > 1) {
        handleInputChange('from_warehouse_id', 0);
      }
    },
    [handleInputChange],
  );

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const fromBranchCode = branches?.find((b: BranchItem) => String(b.og_branch_id) === String(formData.from_branch_id))?.og_branch_code;
  const toBranchCode = branches?.find((b: BranchItem) => String(b.og_branch_id) === String(formData.to_branch_id))?.og_branch_code;
  const fromWarehouses = filterWarehousesByBranch(warehouses || [], formData.from_branch_id, fromBranchCode);
  const toWarehouses = filterWarehousesByBranch(warehouses || [], formData.to_branch_id ?? 0, toBranchCode);

  const recallLookupData = useMemo(() => {
    return recallItems.map((r) => ({
      id: r.id,
      recall_no: r.recall_no,
      recall_date: r.recall_date,
      from_branch_name: r.from_branch_name || '-',
      status: recallDocumentStatusLabel(r.status),
    }));
  }, [recallItems]);

  const mappedVehicles = useMemo(
    () => buildBranchTransferVehicles(vehicles, savedItems, fromWarehouses, formData.from_branch_id),
    [vehicles, savedItems, formData.from_branch_id, fromWarehouses],
  );

  useEffect(() => {
    if (prevFromBranchRef.current !== formData.from_branch_id) {
      setRecallVehicles([]);
      setAddedVehicles([]);
      setSelectedVehicleIds(new Set());
      handleInputChange('from_warehouse_id', 0);
      prevFromBranchRef.current = formData.from_branch_id;
    }
  }, [formData.from_branch_id, handleInputChange]);

  useEffect(() => {
    if (prevRecallNoRef.current === formData.recall_no) return;
    prevRecallNoRef.current = formData.recall_no;
    setRecallVehicles(loadRecallVehiclesForTransfer(formData.recall_no || '', recallItems));
  }, [formData.recall_no, recallItems]);

  const applyRecallNo = useCallback(
    (recallNo: string) => {
      handleInputChange('recall_no', recallNo);
      prevRecallNoRef.current = recallNo;
      setRecallVehicles(loadRecallVehiclesForTransfer(recallNo, recallItems));
    },
    [handleInputChange, recallItems],
  );

  const handleVehiclesSelected = useCallback(
    (ids: (number | string)[]) => {
      const selectedSet = new Set(ids.map((id) => Number(id)));
      const fromPicker = mappedVehicles
        .filter((v) => selectedSet.has(Number(v.id)))
        .map((v) => mapMasterToAdded(v));

      const recallChassisSet = new Set(
        recallVehicles.map((v) => v.chassis_no?.toUpperCase()).filter(Boolean) as string[],
      );

      const nextAdded: BranchTransferVehicleRow[] = fromPicker
        .filter((row) => {
          const ch = row.chassis_no?.toUpperCase() || '';
          return ch && !recallChassisSet.has(ch);
        })
        .map((row) => {
          const whId = Number((row as { warehouse_id?: number }).warehouse_id || row.from_warehouse_id);
          return {
            ...row,
            from_warehouse_id: whId || row.from_warehouse_id,
            warehouse_id: whId || (row as { warehouse_id?: number }).warehouse_id,
          };
        });

      setAddedVehicles(nextAdded);
      syncFromWarehouseId([...recallVehicles, ...nextAdded]);
      setSelectedVehicleIds(new Set(nextAdded.map((v) => Number(v.id))));
    },
    [mappedVehicles, syncFromWarehouseId, recallVehicles],
  );

  const handleAddVehicle = useCallback(
    (vehicle: TransferVehicle) => {
      const chassis = vehicle.chassis_no?.trim() || '';
      const upper = chassis.toUpperCase();
      const inRecall = recallVehicles.some((v) => v.chassis_no?.toUpperCase() === upper);
      const inAdded = addedVehicles.some((v) => v.chassis_no?.toUpperCase() === upper);

      if (inRecall) {
        void Alert.warning(
          'เลขตัวถังซ้ำกับใบเรียกเก็บ',
          `เลขตัวถัง ${chassis} มีในใบเรียกเก็บแล้ว ไม่สามารถเพิ่มซ้ำได้`,
        );
        return;
      }
      if (inAdded) {
        void Alert.warning('เลขตัวถังซ้ำ', `เลขตัวถัง ${chassis} มีในรายการแล้ว`);
        return;
      }

      const row = mapMasterToAdded(vehicle);
      setAddedVehicles((prev) => {
        const next = [...prev, row];
        syncFromWarehouseId([...recallVehicles, ...next]);
        return next;
      });
    },
    [recallVehicles, addedVehicles, syncFromWarehouseId],
  );

  const openAddVehicleModal = useCallback(() => {
    if (!formData.from_branch_id) {
      Alert.warning('กรุณาเลือกสาขาที่โอนก่อน');
      return;
    }
    setAddVehicleModalOpen(true);
  }, [formData.from_branch_id]);

  const handleRemoveRecall = useCallback((id: number) => {
    setRecallVehicles((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const handleRemoveAdded = useCallback((id: number) => {
    setAddedVehicles((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const openVehiclePicker = useCallback(() => {
    if (!formData.from_branch_id) {
      Alert.warning('กรุณาเลือกสาขาที่โอนก่อน');
      return;
    }
    if (fromWarehouses.length === 0) {
      Alert.warning('ไม่พบคลังในสาขานี้');
      return;
    }
    setModal('fromWarehouse', true);
  }, [formData.from_branch_id, fromWarehouses.length, setModal]);

  const isCancelled = formData.status === 'cancelled';
  const hasSoldVehicle = allVehicles.some((v) => !!(v as { contract_no?: string }).contract_no);
  const isLocked = isCancelled || formData.status === 'completed' || hasSoldVehicle;

  const fromBranchName = branches.find(b => b.id === formData.from_branch_id)?.og_branch_name || '-';
  const toBranchName = branches.find(b => b.id === formData.to_branch_id)?.og_branch_name || '-';
  const warehouseIdsInList = new Set(
    allVehicles
      .map((v) => Number((v as { warehouse_id?: number }).warehouse_id || v.from_warehouse_id))
      .filter((id) => !Number.isNaN(id) && id > 0),
  );
  const fromWarehouseName = warehouseIdsInList.size > 0
    ? Array.from(warehouseIdsInList)
        .map((id) => (warehouses || []).find((w) => Number(w.id) === id)?.warehouse_name)
        .filter(Boolean)
        .join(', ')
    : 'เลือกคลังส่งออก...';
  const toWarehouseName = warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name || '-';

  const handleActualSubmit = async () => {
    try {
      if (!formData.from_branch_id || !formData.to_branch_id || !formData.to_warehouse_id || selectedVehicles.length === 0) {
        Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุสาขาที่โอน/รับ คลังที่รับ และเลือกรถอย่างน้อย 1 คัน');
        return;
      }

      const auditData = {
        ...formData,
        created_by: formData.created_by || userName,
        created_date: formData.created_date || new Date().toISOString()
      };

      const payload = { ...auditData, vehicles: selectedVehicles } as Partial<StockTransferItem>;
      if (editingId) await updateItem(editingId, payload);
      else await addItem(payload, 'branch');

      Alert.success('บันทึกข้อมูลการโอนย้ายสำเร็จ').then(() => {
        setViewMode('form');
      });
    } catch (err: unknown) {
      Alert.error('เกิดข้อผิดพลาด', err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const handleConfirmVoid = async (reason: string) => {
    if (!editingId) return;
    const cancelledDate = new Date().toISOString();
    await updateItem(editingId, {
      status: 'cancelled',
      remark: reason,
      cancelled_by: userName,
      cancelled_date: cancelledDate,
    } as Partial<StockTransferItem>);
    setModal('void', false);
    setFormData((prev) => ({
      ...prev,
      status: 'cancelled',
      remark: reason,
      cancelled_by: userName,
      cancelled_date: cancelledDate,
    }));
    Alert.success('ยกเลิกเอกสารสำเร็จ');
  };

  const activeBranchesList = activeBranches;

  const handleNew = () => {
    const resetState = () => {
      setViewMode('form');
      setRecallVehicles([]);
      setAddedVehicles([]);
      setSelectedVehicleIds(new Set());
    };
    const isDirty = Boolean(
      formData.from_branch_id || formData.to_branch_id || formData.recall_no || allVehicles.length > 0 || editingId,
    );
    if (!isDirty) {
      resetForm({ ...emptyForm });
      resetState();
      return;
    }
    confirmReset(resetState);
  };

  const handleLoadTransfer = (row: { id: number }) => {
    const item = savedItems.find((i) => i.id === row.id);
    if (!item) return;
    setFormData({
      transfer_date: item.transfer_date,
      transfer_no: item.transfer_no,
      recall_no: item.recall_no || '',
      from_branch_id: item.from_branch_id,
      from_warehouse_id: item.from_warehouse_id,
      to_branch_id: item.to_branch_id ?? 0,
      to_warehouse_id: item.to_warehouse_id,
      transfer_staff_id: item.transfer_staff_id,
      receiver_staff_id: item.receiver_staff_id || '',
      approver_id: item.approver_id || '',
      approved_date: item.approved_date || '',
      carrier_id1: (item as { carrier_id1?: string }).carrier_id1 || '',
      carrier_id2: (item as { carrier_id2?: string }).carrier_id2 || '',
      remark: item.remark || '',
      created_by: item.created_by,
      created_date: item.created_date,
      status: item.status,
      transfer_type: item.transfer_type,
    } as BranchTransferFormData);
    setEditingId(item.id);
    const saved = (item.vehicles || []) as BranchTransferVehicleRow[];
    if (item.recall_no) {
      const fromRecall = loadRecallVehiclesForTransfer(item.recall_no, recallItems);
      const recallChassis = new Set(fromRecall.map((v) => v.chassis_no.toUpperCase()));
      const recallRows =
        fromRecall.length > 0
          ? fromRecall
          : saved.filter((v) => v._transfer_source === 'recall');
      const addedRows = saved
        .filter((v) => !recallChassis.has(v.chassis_no.toUpperCase()))
        .map((v) => ({ ...v, _transfer_source: 'added' as const }));
      setRecallVehicles(recallRows);
      setAddedVehicles(addedRows);
      prevRecallNoRef.current = item.recall_no;
    } else {
      setRecallVehicles([]);
      setAddedVehicles(
        saved.map((v) => ({
          ...v,
          _transfer_source: v._transfer_source || 'added',
        })),
      );
      prevRecallNoRef.current = '';
    }
  };

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<BranchTransferDraftPayload>(BRANCH_TRANSFER_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.from_branch_id) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกสาขาที่โอนก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const draftName = `ร่าง: ${formData.transfer_no || 'ยังไม่มีเลขที่'} - ${fromBranchName} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, {
      formData,
      recallVehicles,
      addedVehicles,
      selectedVehicleIds: Array.from(selectedVehicleIds),
    }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = useCallback((draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData(draft.payload.formData);
    setRecallVehicles(draft.payload.recallVehicles);
    setAddedVehicles(draft.payload.addedVehicles);
    setSelectedVehicleIds(new Set(draft.payload.selectedVehicleIds));
    setViewMode('form');
    Alert.success('สำเร็จ', 'โหลดข้อมูลฉบับร่างเรียบร้อยแล้ว');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <StepFormLayout
      header={
        <StockStickyFormHeader topOffset="top-0" onCancel={handleGoBack} activeUsers={activeUsers} myPresenceId={presenceMyId}
          title={formData.transfer_type === 'warehouse' ? 'รายละเอียดการโอนย้ายคลังภายใน' : 'บันทึกการโอนย้ายรถออกจากสาขา'}
          icon={formData.transfer_type === 'warehouse' ? TbBuildingWarehouse : TbArrowsTransferDown}
          onBack={handleGoBack}
          notifySave={
            isLocked
              ? undefined
              : {
                  triggerId: 'notifysave-submit-btn-tf',
                  editingId: editingId ? Number(editingId) : null,
                  onCancel: handleGoBack,
                  onSubmit: handleActualSubmit,
                  onDraft: saveDraft,
                  onBeforeSubmit: () => {
                    if (!formData.from_branch_id || !formData.to_branch_id || !formData.to_warehouse_id || allVehicles.length === 0) {
                      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุสาขาที่โอน/รับ คลังที่รับ และเลือกรถอย่างน้อย 1 คัน');
                      return false;
                    }
                    return {
                      'เลขที่โอนย้ายรถออกจากสาขา': formData.transfer_no || 'สร้างใหม่อัตโนมัติ',
                      'วันที่โอนย้ายรถออกจากสาขา': formData.transfer_date || '-',
                      'สาขาที่โอน': fromBranchName || '-',
                      'คลังที่โอน': fromWarehouseName || '-',
                      'สาขาที่รับ': toBranchName || '-',
                      'คลังที่รับ': toWarehouseName || '-',
                      'เลขที่เรียกเก็บ': formData.recall_no || '-',
                      'พนักงานที่โอน': formData.transfer_staff_id || '-',
                      'หมายเหตุ': formData.remark || '-',
                      'จำนวนรถ': `${allVehicles.length} คัน`,
                    };
                  },
                  formData,
                }
          }
          onVoid={(!editingId || isLocked) ? undefined : () => setModal('void', true)}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.transfer_no || '--'} docLabel="Transfer No." saveLabel="บันทึกใบโอนย้าย"
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          leftActions={
            formData.transfer_type === 'warehouse' ? undefined : (
              <InquiryButton
                title="สอบถามประวัติการโอนย้าย"
                data={transferInquiryData}
                columns={[
                  { key: 'transfer_no', label: 'เลขที่โอนย้าย' },
                  { key: 'transfer_date', label: 'วันที่โอนย้าย' },
                  { key: 'from_branch_name', label: 'สาขาที่โอน' },
                  { key: 'to_branch_name', label: 'สาขาที่รับ' },
                  { key: 'status', label: 'สถานะ' },
                ]}
                onSelect={handleLoadTransfer}
              />
            )
          }
          toolsScope="stock-transfer-branch"
          toolsFullCatalog={STOCK_TOOLS_CATALOG}
          toolsCatalog={[
            {
              id: 'print-transfer',
              label: 'พิมพ์ใบโอนย้าย',
              icon: TbArrowsLeftRight,
              onClick: () =>
                Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
            },
          ]}
        />
      }
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        {formData.status === 'completed' && (
          <div className="px-6 py-3 border-b border-zinc-100 flex items-center justify-end">
            <BodyText as="span" className="px-3 py-1.5 rounded-lg bg-green-50 text-green-600 text-xs font-medium border border-green-200">
              Completed
            </BodyText>
          </div>
        )}

        <div className="p-6 space-y-8">
          {isCancelled && (
            <VoidInformationBanner
              reason={formData.remark}
              cancelledBy={formData.cancelled_by || 'System'}
              recordDate={formData.cancelled_date}
            />
          )}

          {formData.transfer_type === 'warehouse' ? (
            <WarehouseTransferHeaderForm
              formData={formData}
              handleInputChange={handleInputChange}
              setModal={(key: string, val: boolean) => {
                if (key === 'branch') setModal('fromBranch', val);
                else setModal(key, val);
              }}
              activeBranches={activeBranches}
              branchWarehouses={filterWarehousesByBranch(warehouses || [], formData.from_branch_id, fromBranchCode)}
              isReadOnly={isLocked}
            />
          ) : (
            <TransferHeaderForm
              formData={formData}
              handleInputChange={handleInputChange}
              setModal={setModal}
              activeBranches={activeBranchesList}
              fromWarehouses={fromWarehouses}
              toWarehouses={toWarehouses}
              fromWarehouseSummary={allVehicles.length > 0 ? fromWarehouseName : ''}
              onOpenVehiclePicker={openVehiclePicker}
              isReadOnly={isLocked}
            />
          )}

          <div className="pt-4 border-t border-gray-100">
            <TransferBranchVehicleTable
              recallVehicles={recallVehicles}
              addedVehicles={addedVehicles}
              recallNo={formData.recall_no}
              warehouses={warehouses || []}
              fromWarehouseName={fromWarehouseName}
              toWarehouseName={warehouses.find(w => Number(w.id) === Number(formData.to_warehouse_id))?.warehouse_name}
              fromBranchName={branches.find(b => Number(b.id) === Number(formData.from_branch_id))?.og_branch_name}
              toBranchName={branches.find(b => Number(b.id) === Number(formData.to_branch_id))?.og_branch_name}
              onRemoveRecall={handleRemoveRecall}
              onRemoveAdded={handleRemoveAdded}
              onOpenAddVehicle={isLocked ? undefined : openAddVehicleModal}
              onOpenWarehousePicker={isLocked ? undefined : openVehiclePicker}
              selectedIds={selectedVehicleIds}
              onSelectedIdsChange={setSelectedVehicleIds}
              isReadOnly={isLocked}
            />
          </div>
        </div>
      </div>

      <RecordCreatorInfo 
        creatorName={formData.created_by || userName || '-'} 
        createdDate={formatMetaDate(formData.created_date) || '-'} 
      />

      <LookupModal
        open={!!modals.recall}
        title="เลือกเลขที่เรียกเก็บ"
        data={recallLookupData}
        columns={RECALL_LOOKUP_COLUMNS}
        selectOnRowClick
        onSelect={(r) => { applyRecallNo(r.recall_no); setModal('recall', false); }}
        onClose={() => setModal('recall', false)}
      />
      <LookupModal
        open={!!modals.fromBranch}
        title="เลือกสาขาที่โอน"
        data={activeBranchesList}
        columns={BRANCH_LOOKUP_COLUMNS}
        selectOnRowClick
        onSelect={b => { handleInputChange('from_branch_id', b.id); handleInputChange('from_warehouse_id', 0); setRecallVehicles([]); setAddedVehicles([]); setSelectedVehicleIds(new Set()); setModal('fromBranch', false); }}
        onClose={() => setModal('fromBranch', false)}
      />
      <VehicleSelectionModal
        open={!!modals.fromWarehouse}
        onClose={() => setModal('fromWarehouse', false)}
        warehouses={fromWarehouses}
        allVehicles={mappedVehicles}
        selectedVehicleIds={addedVehicles.map(v => v.id as number | string)}
        onVehiclesSelected={handleVehiclesSelected}
        fromBranchName={branches.find(b => b.id === formData.from_branch_id)?.og_branch_name}
        recallChassis={recallVehicles.map((v) => v.chassis_no || '').filter(Boolean)}
        addedChassis={addedVehicles.map((v) => v.chassis_no || '').filter(Boolean)}
      />
      <TransferAddVehicleModal
        open={addVehicleModalOpen}
        onClose={() => setAddVehicleModalOpen(false)}
        onSubmit={handleAddVehicle}
        lookupVehicles={mappedVehicles}
        warehouses={warehouses || []}
        recallChassis={recallVehicles.map((v) => v.chassis_no || '').filter(Boolean)}
        existingChassis={allVehicles.map((v) => v.chassis_no || '').filter(Boolean)}
      />
      <LookupModal
        open={!!modals.toBranch}
        title="เลือกสาขาที่รับ"
        data={activeBranchesList}
        columns={BRANCH_LOOKUP_COLUMNS}
        selectOnRowClick
        onSelect={b => { handleInputChange('to_branch_id', b.id); handleInputChange('to_warehouse_id', 0); setModal('toBranch', false); }}
        onClose={() => setModal('toBranch', false)}
      />
      <LookupModal
        open={!!modals.toWarehouse}
        title="เลือกคลังที่รับ"
        data={toWarehouses}
        columns={WAREHOUSE_LOOKUP_COLUMNS}
        selectOnRowClick
        onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('toWarehouse', false); }}
        onClose={() => setModal('toWarehouse', false)}
      />
      <VoidModal
        open={!!modals.void}
        onClose={() => setModal('void', false)}
        onConfirm={handleConfirmVoid}
        title="ยกเลิกใบโอนย้ายรถออกจากสาขา"
        docNo={formData.transfer_no || '--'}
        docType="ใบโอนย้ายรถออกจากสาขา"
        requestedBy={userName}
        voidDate={new Date().toLocaleDateString('th-TH')}
      />
      <ScrollToTop />
    </StepFormLayout>
  );
};

export default BranchTransferFormContainer;
