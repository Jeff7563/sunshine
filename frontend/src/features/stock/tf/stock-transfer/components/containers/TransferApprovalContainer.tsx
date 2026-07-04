import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLocalStorageState, useRememberPreference } from '@/features/stock/hooks/useLocalStorageState';
import { Alert } from '@/utils/sweetalert';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/hook';
import type { StockTransferItem, TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import TransferApprovalView from '../dashboard/TransferApprovalView';
import type { RejectReasonSelection } from '../form/TransferApprovalRejectModal';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm = {
  id: 0,
  approval_no: '', transfer_date: '', receive_date: '', transfer_no: '',
  from_branch_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', from_warehouse_id: 0,
  vehicles: [], created_by: '', created_date: today,
} as unknown as StockTransferItem;

const buildApprovedVehicles = (vehicles: TransferVehicle[] = []) =>
  vehicles.map((vehicle) => ({ ...vehicle, approved_status: 'Approved' as const }));

const resolveBranchName = (
  branches: Array<{ id?: number; branch_id?: number; branch_name?: string }>,
  branchId?: number,
  fallbackName?: string,
) =>
  branches.find(
    (branch) => Number(branch.id || branch.branch_id || 0) === Number(branchId || 0),
  )?.branch_name || fallbackName || '-';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch { return dateStr; }
};

export default function TransferApprovalContainer() {
  const auth = useAuth();
  const account = auth?.account;
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';
  const rememberPreferences = useRememberPreference('stock.transfer.approval.remember');

  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, updateItem, approveItem } = useStStockTransfer();
  const [formData, setFormData] = useState<StockTransferItem>({ ...emptyForm } as StockTransferItem);
  const [vehicles, setVehicles] = useState<TransferVehicle[]>([]);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [detailMode, setDetailMode] = useState<'view' | 'approve' | 'reject'>('view');
  const [visibleColumnKeys, setVisibleColumnKeys] = useLocalStorageState<string[]>(
    'stock.transfer.approval.detailColumns',
    ['row_number', 'brand', 'model_desc', 'type_code', 'engine_size', 'chassis_no', 'engine_no', 'transfer_status'],
    { enabled: rememberPreferences.enabled },
  );
  const [searchTerm, setSearchTerm, resetSearchTerm] = useLocalStorageState('stock.transfer.approval.searchTerm', '', { enabled: rememberPreferences.enabled });
  const [dateFrom, setDateFrom, resetDateFrom] = useLocalStorageState('stock.transfer.approval.dateFrom', '', { enabled: rememberPreferences.enabled });
  const [dateTo, setDateTo, resetDateTo] = useLocalStorageState('stock.transfer.approval.dateTo', '', { enabled: rememberPreferences.enabled });
  const [statusFilters, setStatusFilters, resetStatusFilters] = useLocalStorageState<string[]>('stock.transfer.approval.statusFilters', [], { enabled: rememberPreferences.enabled });
  const [fromBranchFilters, setFromBranchFilters, resetFromBranchFilters] = useLocalStorageState<string[]>('stock.transfer.approval.fromBranchFilters', [], { enabled: rememberPreferences.enabled });
  const [toBranchFilters, setToBranchFilters, resetToBranchFilters] = useLocalStorageState<string[]>('stock.transfer.approval.toBranchFilters', [], { enabled: rememberPreferences.enabled });
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [batchPreviewItems, setBatchPreviewItems] = useState<StockTransferItem[]>([]);
  const [rejectPreviewItems, setRejectPreviewItems] = useState<StockTransferItem[]>([]);
  const [rejectReasonOverrides, setRejectReasonOverrides] = useState<Record<number, RejectReasonSelection>>({});
  const [batchRejectEditingItemId, setBatchRejectEditingItemId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingApprovals = savedItems.filter(i => i.status === 'pending');
  const historyApprovals = savedItems.filter(i => i.status !== 'pending');
  const approvedToday = historyApprovals.filter(i => i.status === 'approved').length;
  const rejectedToday = historyApprovals.filter(i => i.status === 'cancelled').length;

  const selectedPendingItems = useMemo(
    () => pendingApprovals.filter((item) => selectedIds.has(item.id)),
    [pendingApprovals, selectedIds],
  );

  const activeMetricStatus = useMemo(() => {
    if (statusFilters.length === 0) return 'all';
    return statusFilters.length === 1 ? (statusFilters[0] || 'all') : '';
  }, [statusFilters]);

  const tableData = useMemo(() => {
    return savedItems.filter((i) => {
      const fromBranchName = resolveBranchName(branches, i.from_branch_id, i.from_branch_name);
      const toBranchName = resolveBranchName(branches, i.to_branch_id, i.to_branch_name);
      const term = searchTerm.trim().toLowerCase();
      const matchSearch =
        !term ||
        i.transfer_no.toLowerCase().includes(term) ||
        (i.transfer_staff_id || '').toLowerCase().includes(term) ||
        fromBranchName.toLowerCase().includes(term) ||
        toBranchName.toLowerCase().includes(term);
      const matchDateFrom = dateFrom ? i.transfer_date >= dateFrom : true;
      const matchDateTo = dateTo ? i.transfer_date <= dateTo : true;
      const matchStatus = statusFilters.length === 0 || statusFilters.includes(i.status);
      const matchFromBranch = fromBranchFilters.length === 0 || fromBranchFilters.includes(fromBranchName);
      const matchToBranch = toBranchFilters.length === 0 || toBranchFilters.includes(toBranchName);

      return (
        matchSearch &&
        matchDateFrom &&
        matchDateTo &&
        matchStatus &&
        matchFromBranch &&
        matchToBranch
      );
    });
  }, [savedItems, searchTerm, dateFrom, dateTo, statusFilters, fromBranchFilters, toBranchFilters, branches]);

  const openDetails = (item: StockTransferItem, mode: 'view' | 'approve' | 'reject' = 'view') => {
    setFormData(item);
    setVehicles(item.vehicles || []);
    setDetailMode(mode);
    setDetailsModalOpen(true);
  };

  const closeDetails = () => {
    setDetailsModalOpen(false);
    setDetailMode('view');
    setBatchRejectEditingItemId(null);
  };

  useEffect(() => {
    setSelectedIds((prev) => {
      const next = new Set(
        [...prev].filter((id) => pendingApprovals.some((item) => item.id === id)),
      );
      if (next.size === prev.size && [...next].every((id) => prev.has(id))) {
        return prev;
      }
      return next;
    });
  }, [pendingApprovals]);

  const openApprovePreview = (items: StockTransferItem[]) => {
    if (items.length === 0) return;

    if (items.length === 1) {
      openDetails(items[0]!, 'approve');
      return;
    }

    setBatchPreviewItems(items);
  };

  const handleApproveItem = (item: StockTransferItem) => {
    openApprovePreview([item]);
  };

  const handleApproveSelected = () => {
    openApprovePreview(selectedPendingItems);
  };

  const handleReject = (itemsOrItem?: StockTransferItem[] | StockTransferItem) => {
    const items = Array.isArray(itemsOrItem)
      ? itemsOrItem
      : itemsOrItem
        ? [itemsOrItem]
        : selectedPendingItems;

    if (items.length === 0) return;
    if (items.length === 1) {
      openDetails(items[0]!, 'reject');
      return;
    }
    setRejectReasonOverrides({});
    setBatchRejectEditingItemId(null);
    setRejectPreviewItems(items);
  };

  const handleEditBatchRejectItemReason = (item: StockTransferItem) => {
    setBatchRejectEditingItemId(item.id);
    openDetails(item, 'reject');
  };

  const handleSaveBatchRejectItemReason = (selection: RejectReasonSelection) => {
    setRejectReasonOverrides((prev) => ({
      ...prev,
      [formData.id]: selection,
    }));
    closeDetails();
  };

  const handleApproveSubmit = async (items: StockTransferItem[]) => {
    if (items.length === 0) return;

    const approveConfirm = await Alert.confirm(
      items.length === 1
        ? 'ยืนยันอนุมัติรายการนี้?'
        : `ยืนยันอนุมัติ ${items.length} ใบ?`,
      items.length === 1
        ? `เลขที่เอกสาร ${items[0]?.transfer_no || '-'} จะถูกอนุมัติ`
        : 'รายการโอนย้ายที่เลือกทั้งหมดจะถูกอนุมัติ',
    );
    if (!approveConfirm.isConfirmed) return;

    setIsSubmitting(true);
    try {
      for (const item of items) {
        await approveItem(item.id, userName, buildApprovedVehicles(item.vehicles || []));
      }

      setSelectedIds((prev) => {
        const next = new Set(prev);
        items.forEach((item) => next.delete(item.id));
        return next;
      });
      setBatchPreviewItems([]);
      setRejectPreviewItems([]);
      closeDetails();
      Alert.success(
        items.length === 1
          ? 'อนุมัติรายการโอนย้ายเรียบร้อย'
          : `อนุมัติรายการโอนย้าย ${items.length} ใบเรียบร้อย`,
      );
    } catch (error) {
      console.error(error);
      Alert.error('ไม่สามารถอนุมัติรายการโอนย้ายได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRejectSubmit = async (
    items: StockTransferItem[],
    defaultReason: RejectReasonSelection | null,
    overrides: Record<number, RejectReasonSelection> = {},
  ) => {
    if (items.length === 0) return;

    const rejectConfirm = await Alert.confirm(
      items.length === 1
        ? 'ยืนยันปฏิเสธรายการนี้?'
        : `ยืนยันปฏิเสธ ${items.length} ใบ?`,
      items.length === 1
        ? `เลขที่เอกสาร ${items[0]?.transfer_no || '-'} จะถูกปฏิเสธ`
        : 'รายการโอนย้ายที่เลือกทั้งหมดจะถูกปฏิเสธ',
      'warning',
    );
    if (!rejectConfirm.isConfirmed) return;

    setIsSubmitting(true);
    try {
      for (const item of items) {
        const reasonLabel = overrides[item.id]?.reasonLabel || defaultReason?.reasonLabel || '';
        if (!reasonLabel) {
          throw new Error(`missing reject reason for item ${item.id}`);
        }
        await updateItem(item.id, {
          status: 'cancelled',
          remark: reasonLabel,
          approver_id: userName,
          approved_date: new Date().toISOString(),
        });
      }

      setSelectedIds((prev) => {
        const next = new Set(prev);
        items.forEach((item) => next.delete(item.id));
        return next;
      });
      setRejectReasonOverrides({});
      setBatchRejectEditingItemId(null);
      setRejectPreviewItems([]);
      setBatchPreviewItems([]);
      closeDetails();
      Alert.info(
        items.length === 1
          ? 'ปฏิเสธรายการโอนย้ายเรียบร้อย'
          : `ปฏิเสธรายการโอนย้าย ${items.length} ใบเรียบร้อย`,
      );
    } catch (error) {
      console.error(error);
      Alert.error('ไม่สามารถปฏิเสธรายการโอนย้ายได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <TransferApprovalView
      branches={branches}
      warehouses={warehouses}
      savedItems={savedItems}
      pendingApprovals={pendingApprovals}
      tableData={tableData}
      approvedToday={approvedToday}
      rejectedToday={rejectedToday}
      rememberPreferences={rememberPreferences}
      searchTerm={searchTerm}
      dateFrom={dateFrom}
      dateTo={dateTo}
      statusFilters={statusFilters}
      fromBranchFilters={fromBranchFilters}
      toBranchFilters={toBranchFilters}
      activeMetricStatus={activeMetricStatus}
      formData={formData}
      vehicles={vehicles}
      visibleColumnKeys={visibleColumnKeys}
      selectedIds={selectedIds}
      selectedPendingItems={selectedPendingItems}
      detailsModalOpen={detailsModalOpen}
      detailMode={detailMode}
      batchPreviewItems={batchPreviewItems}
      rejectPreviewItems={rejectPreviewItems}
      rejectReasonOverrides={rejectReasonOverrides}
      activeSingleRejectReasonId={
        batchRejectEditingItemId && rejectReasonOverrides[batchRejectEditingItemId]
          ? rejectReasonOverrides[batchRejectEditingItemId]!.reasonId
          : ''
      }
      isEditingBatchRejectReason={batchRejectEditingItemId !== null}
      isSubmitting={isSubmitting}
      userName={userName}
      formatMetaDate={formatMetaDate}
      onRefresh={() => window.location.reload()}
      onSearchChange={setSearchTerm}
      onDateFromChange={setDateFrom}
      onDateToChange={setDateTo}
      onStatusFiltersChange={setStatusFilters}
      onFromBranchFiltersChange={setFromBranchFilters}
      onToBranchFiltersChange={setToBranchFilters}
      onResetFilters={() => {
        resetSearchTerm();
        resetDateFrom();
        resetDateTo();
        resetStatusFilters();
        resetFromBranchFilters();
        resetToBranchFilters();
      }}
      onStatusFilterChange={(status) => setStatusFilters(status === 'all' ? [] : [status])}
      onSelectedIdsChange={setSelectedIds}
      onViewDetails={(item) => openDetails(item, 'view')}
      onDirectApprove={handleApproveItem}
      onApproveSelected={handleApproveSelected}
      onReject={handleReject}
      onApprove={() => handleApproveSubmit([formData])}
      onOpenApproveDetails={() => setDetailMode('approve')}
      onOpenRejectDetails={() => setDetailMode('reject')}
      onCloseDetails={closeDetails}
      onEditBatchRejectItemReason={handleEditBatchRejectItemReason}
      onSaveSingleRejectReason={handleSaveBatchRejectItemReason}
      onVisibleColumnKeysChange={setVisibleColumnKeys}
      onCloseBatchPreview={() => setBatchPreviewItems([])}
      onConfirmBatchApprove={() => handleApproveSubmit(batchPreviewItems)}
      onCloseRejectPreview={() => {
        setRejectPreviewItems([]);
        setRejectReasonOverrides({});
        setBatchRejectEditingItemId(null);
      }}
      onConfirmReject={(selection) =>
        handleRejectSubmit(
          rejectPreviewItems.length > 0 ? rejectPreviewItems : [formData],
          selection,
          rejectReasonOverrides,
        )
      }
    />
  );
}
