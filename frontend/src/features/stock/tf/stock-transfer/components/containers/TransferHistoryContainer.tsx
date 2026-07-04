import { useState, useMemo, useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLocalStorageState, useRememberPreference } from '@/features/stock/hooks/useLocalStorageState';
import { useStockBranchScope } from '@/features/stock/hooks/useStockBranchScope';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { prepareRawExcelDownload } from '@/features/stock/utils/excelUtils';
import { formatDate } from '@/features/stock/utils/formatDate';
import { Alert } from '@/utils/sweetalert';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/hook';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import {
  computeTransferHistorySummary,
  filterTransferHistoryItems,
  type TransferHistoryFilterState,
} from '../../lib/transferHistoryFilters';
import TransferHistoryView from '../dashboard/TransferHistoryView';

interface FilterOption {
  value: string;
  label: string;
  branchValue?: string;
}

interface TransferHistoryExportState {
  isOpen: boolean;
  status: 'idle' | 'processing' | 'ready';
  progress: number;
  fileName: string;
  fileLabel: string;
  generatedAt: string;
  downloadUrl: string;
}

const ALL_VALUE = 'all';

const matchesBranchId = (candidate: string | number | null | undefined, target: string | number | null | undefined) => {
  if (candidate === null || candidate === undefined || target === null || target === undefined) {
    return false;
  }
  return String(candidate) === String(target);
};

const getTransferTypeLabel = (transferType?: string) => {
  if (transferType === 'warehouse') return 'โอนระหว่างคลัง';
  if (transferType === 'branch') return 'โอนระหว่างสาขา';
  return transferType || '-';
};

const getTransferStatusLabel = (status?: string) => {
  switch (status) {
    case 'pending':
      return 'รออนุมัติ';
    case 'approved':
      return 'อนุมัติแล้ว';
    case 'received':
      return 'รับโอนแล้ว';
    case 'completed':
      return 'เสร็จสิ้น';
    case 'cancelled':
      return 'ยกเลิก';
    default:
      return status || '-';
  }
};

const buildUniqueOptions = (
  values: Array<{ value: string | number | null | undefined; label: string; branchValue?: string | number | null | undefined }>,
): FilterOption[] => {
  const unique = new Map<string, FilterOption>();

  values.forEach((entry) => {
    const value = String(entry.value ?? '').trim();
    const label = entry.label?.trim();
    if (!value || !label) return;

    unique.set(value, {
      value,
      label,
      branchValue: entry.branchValue !== undefined && entry.branchValue !== null ? String(entry.branchValue) : undefined,
    });
  });

  return Array.from(unique.values()).sort((a, b) => a.label.localeCompare(b.label, 'th'));
};

export default function TransferHistoryContainer() {
  const { items, fetchItems, loading, error } = useStStockTransfer();
  const { account, isAdmin } = useAuth();
  const { branchId } = useStockBranchScope();
  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const rememberPreferences = useRememberPreference('stock.transfer.history.remember');

  const [searchTerm, setSearchTerm, resetSearchTerm] = useLocalStorageState('stock.transfer.history.searchTerm', '', { enabled: rememberPreferences.enabled });
  const [statusFilter, setStatusFilter, resetStatusFilter] = useLocalStorageState('stock.transfer.history.statusFilter', 'all', { enabled: rememberPreferences.enabled });
  const [dateFilterVal, setDateFilterVal, resetDateFilterVal] = useLocalStorageState<{ from: string | null; to: string | null }>(
    'stock.transfer.history.dateRange',
    { from: null, to: null },
    { enabled: rememberPreferences.enabled },
  );
  const [fromBranchId, setFromBranchId, resetFromBranchId] = useLocalStorageState('stock.transfer.history.fromBranchId', ALL_VALUE, { enabled: rememberPreferences.enabled });
  const [toBranchId, setToBranchId, resetToBranchId] = useLocalStorageState('stock.transfer.history.toBranchId', ALL_VALUE, { enabled: rememberPreferences.enabled });
  const [fromWarehouseId, setFromWarehouseId, resetFromWarehouseId] = useLocalStorageState('stock.transfer.history.fromWarehouseId', ALL_VALUE, { enabled: rememberPreferences.enabled });
  const [toWarehouseId, setToWarehouseId, resetToWarehouseId] = useLocalStorageState('stock.transfer.history.toWarehouseId', ALL_VALUE, { enabled: rememberPreferences.enabled });
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectedTransfer, setSelectedTransfer] = useState<StockTransferItem | null>(null);
  const [exportState, setExportState] = useState<TransferHistoryExportState>({
    isOpen: false,
    status: 'idle',
    progress: 0,
    fileName: '',
    fileLabel: '',
    generatedAt: '',
    downloadUrl: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const exportProgressTimerRef = useRef<number | null>(null);
  const exportReadyTimeoutRef = useRef<number | null>(null);
  const exportAutoCloseTimeoutRef = useRef<number | null>(null);
  const exportRevokeRef = useRef<(() => void) | null>(null);

  const canViewAllBranches = isAdmin() || String(account?.role ?? '').toLowerCase() === 'hq';

  const branchNameLookup = useMemo(() => {
    return new Map(
      (branches || []).map((branch) => [
        String(branch.id ?? branch.og_branch_id ?? branch.branch_id ?? ''),
        branch.branch_name ?? branch.og_branch_name ?? '',
      ]),
    );
  }, [branches]);

  const warehouseLookup = useMemo(() => {
    return new Map(
      (warehouses || []).map((warehouse) => [
        String(warehouse.id ?? ''),
        {
          name: warehouse.warehouse_name ?? '',
          branchValue: warehouse.og_branch_id !== null && warehouse.og_branch_id !== undefined
            ? String(warehouse.og_branch_id)
            : '',
        },
      ]),
    );
  }, [warehouses]);

  const scopedItems = useMemo(() => {
    return items
      .filter((item) => {
        if (canViewAllBranches) return true;
        if (!branchId) return false;
        return matchesBranchId(item.from_branch_id, branchId) || matchesBranchId(item.to_branch_id, branchId);
      })
      .map((item) => {
        const fromBranchName = item.from_branch_name || branchNameLookup.get(String(item.from_branch_id ?? '')) || '-';
        const toBranchName = item.to_branch_name || branchNameLookup.get(String(item.to_branch_id ?? '')) || '-';
        const fromWarehouseName = item.from_warehouse_name || warehouseLookup.get(String(item.from_warehouse_id ?? ''))?.name || '-';
        const toWarehouseName = item.to_warehouse_name || warehouseLookup.get(String(item.to_warehouse_id ?? ''))?.name || '-';

        return {
          ...item,
          from_branch_name: fromBranchName,
          to_branch_name: toBranchName,
          from_warehouse_name: fromWarehouseName,
          to_warehouse_name: toWarehouseName,
        };
      });
  }, [items, canViewAllBranches, branchId, branchNameLookup, warehouseLookup]);

  const summary = useMemo(() => computeTransferHistorySummary(scopedItems), [scopedItems]);

  const filterState = useMemo<TransferHistoryFilterState>(() => ({
    searchTerm,
    statusFilter,
    dateFilterVal,
    fromBranchId,
    toBranchId,
    fromWarehouseId,
    toWarehouseId,
  }), [searchTerm, statusFilter, dateFilterVal, fromBranchId, toBranchId, fromWarehouseId, toWarehouseId]);

  const filteredItems = useMemo(
    () => filterTransferHistoryItems(scopedItems, filterState),
    [scopedItems, filterState],
  );

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const fromBranchOptions = useMemo(
    () => buildUniqueOptions(scopedItems.map((item) => ({
      value: item.from_branch_id,
      label: item.from_branch_name || '-',
    }))),
    [scopedItems],
  );

  const toBranchOptions = useMemo(
    () => buildUniqueOptions(scopedItems.map((item) => ({
      value: item.to_branch_id,
      label: item.to_branch_name || '-',
    }))),
    [scopedItems],
  );

  const fromWarehouseOptions = useMemo(() => {
    const options = buildUniqueOptions(scopedItems.map((item) => ({
      value: item.from_warehouse_id,
      label: item.from_warehouse_name || '-',
      branchValue: item.from_branch_id,
    })));

    if (fromBranchId === ALL_VALUE) return options;
    return options.filter((option) => option.branchValue === fromBranchId);
  }, [scopedItems, fromBranchId]);

  const toWarehouseOptions = useMemo(() => {
    const options = buildUniqueOptions(scopedItems.map((item) => ({
      value: item.to_warehouse_id,
      label: item.to_warehouse_name || '-',
      branchValue: item.to_branch_id,
    })));

    if (toBranchId === ALL_VALUE) return options;
    return options.filter((option) => option.branchValue === toBranchId);
  }, [scopedItems, toBranchId]);

  const selectedItems = useMemo(
    () => scopedItems.filter((item) => selectedIds.has(item.id)),
    [scopedItems, selectedIds],
  );

  const allFilteredSelected = filteredItems.length > 0 && filteredItems.every((item) => selectedIds.has(item.id));

  useEffect(() => {
    const validIds = new Set(scopedItems.map((item) => item.id));
    setSelectedIds((prev) => {
      const next = new Set<number>();
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [scopedItems]);

  useEffect(() => {
    return () => {
      if (exportProgressTimerRef.current) {
        window.clearInterval(exportProgressTimerRef.current);
      }
      if (exportReadyTimeoutRef.current) {
        window.clearTimeout(exportReadyTimeoutRef.current);
      }
      if (exportAutoCloseTimeoutRef.current) {
        window.clearTimeout(exportAutoCloseTimeoutRef.current);
      }
      exportRevokeRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!selectedTransfer) return;

    const nextTransfer = scopedItems.find((item) => item.id === selectedTransfer.id) || null;
    if (!nextTransfer) {
      setSelectedTransfer(null);
      return;
    }

    if (nextTransfer !== selectedTransfer) {
      setSelectedTransfer(nextTransfer);
    }
  }, [scopedItems, selectedTransfer]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, dateFilterVal.from, dateFilterVal.to, fromBranchId, toBranchId, fromWarehouseId, toWarehouseId]);

  useEffect(() => {
    if (fromBranchId !== ALL_VALUE && !fromBranchOptions.some((option) => option.value === fromBranchId)) {
      setFromBranchId(ALL_VALUE);
    }
  }, [fromBranchId, fromBranchOptions]);

  useEffect(() => {
    if (toBranchId !== ALL_VALUE && !toBranchOptions.some((option) => option.value === toBranchId)) {
      setToBranchId(ALL_VALUE);
    }
  }, [toBranchId, toBranchOptions]);

  useEffect(() => {
    if (fromWarehouseId !== ALL_VALUE && !fromWarehouseOptions.some((option) => option.value === fromWarehouseId)) {
      setFromWarehouseId(ALL_VALUE);
    }
  }, [fromWarehouseId, fromWarehouseOptions]);

  useEffect(() => {
    if (toWarehouseId !== ALL_VALUE && !toWarehouseOptions.some((option) => option.value === toWarehouseId)) {
      setToWarehouseId(ALL_VALUE);
    }
  }, [toWarehouseId, toWarehouseOptions]);

  const handleResetFilters = () => {
    resetSearchTerm();
    resetStatusFilter();
    resetDateFilterVal();
    resetFromBranchId();
    resetToBranchId();
    resetFromWarehouseId();
    resetToWarehouseId();
  };

  const handleOpenDetail = (item: StockTransferItem) => {
    setSelectedTransfer(item);
  };

  const handleCloseDetail = () => {
    setSelectedTransfer(null);
  };

  const handleToggleRowSelection = (itemId: number, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(itemId);
      } else {
        next.delete(itemId);
      }
      return next;
    });
  };

  const handleToggleSelectAllFiltered = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredItems.forEach((item) => {
        if (checked) {
          next.add(item.id);
        } else {
          next.delete(item.id);
        }
      });
      return next;
    });
  };

  const handleRefresh = async () => {
    await fetchItems();
  };

  const cleanupPreparedExport = () => {
    if (exportProgressTimerRef.current) {
      window.clearInterval(exportProgressTimerRef.current);
      exportProgressTimerRef.current = null;
    }
    if (exportReadyTimeoutRef.current) {
      window.clearTimeout(exportReadyTimeoutRef.current);
      exportReadyTimeoutRef.current = null;
    }
    if (exportAutoCloseTimeoutRef.current) {
      window.clearTimeout(exportAutoCloseTimeoutRef.current);
      exportAutoCloseTimeoutRef.current = null;
    }
    exportRevokeRef.current?.();
    exportRevokeRef.current = null;
  };

  const closeExportPanel = () => {
    cleanupPreparedExport();
    setExportState({
      isOpen: false,
      status: 'idle',
      progress: 0,
      fileName: '',
      fileLabel: '',
      generatedAt: '',
      downloadUrl: '',
    });
  };

  const downloadPreparedExport = () => {
    if (!exportState.downloadUrl || !exportState.fileName) return;

    const link = document.createElement('a');
    link.href = exportState.downloadUrl;
    link.download = exportState.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (exportAutoCloseTimeoutRef.current) {
      window.clearTimeout(exportAutoCloseTimeoutRef.current);
    }

    exportAutoCloseTimeoutRef.current = window.setTimeout(() => {
      closeExportPanel();
    }, 3500);
  };

  const handleExportSelected = () => {
    if (selectedItems.length === 0) {
      void Alert.warning('ยังไม่ได้เลือกรายการ', 'กรุณาเลือกอย่างน้อย 1 ใบโอนย้ายก่อน export Excel');
      return;
    }

    const exportRows = selectedItems.map((item) => ({
      'เลขที่โอนย้าย': item.transfer_no || '-',
      'วันที่โอนย้าย': item.transfer_date ? formatDate(item.transfer_date) : '-',
      'ประเภทการโอนย้าย': getTransferTypeLabel(item.transfer_type),
      'สาขาต้นทาง': item.from_branch_name || '-',
      'คลังต้นทาง': item.from_warehouse_name || '-',
      'สาขาปลายทาง': item.to_branch_name || '-',
      'คลังปลายทาง': item.to_warehouse_name || '-',
      'จำนวนรถ': item.vehicles?.length || 0,
      'สถานะ': getTransferStatusLabel(item.status),
      'ผู้อนุมัติ': item.approver_id || '-',
      'วันที่อนุมัติ': item.approved_date ? formatDate(item.approved_date) : '-',
      'วันที่รับโอน': item.receive_date ? formatDate(item.receive_date) : '-',
    }));

    cleanupPreparedExport();

    const exportDate = new Date();
    const fileName = `transfer-history-${exportDate.toISOString().slice(0, 10)}.xlsx`;
    const prepared = prepareRawExcelDownload(
      exportRows,
      fileName,
      'Transfer History',
    );

    exportRevokeRef.current = prepared.revoke;

    setExportState({
      isOpen: true,
      status: 'processing',
      progress: 8,
      fileName,
      fileLabel: `Transfer History - ${selectedItems.length} รายการ`,
      generatedAt: '',
      downloadUrl: '',
    });

    let progress = 8;
    exportProgressTimerRef.current = window.setInterval(() => {
      progress = Math.min(progress + 18, 92);
      setExportState((prev) => ({
        ...prev,
        progress,
      }));
    }, 180);

    exportReadyTimeoutRef.current = window.setTimeout(() => {
      if (exportProgressTimerRef.current) {
        window.clearInterval(exportProgressTimerRef.current);
        exportProgressTimerRef.current = null;
      }
      exportReadyTimeoutRef.current = null;

      setExportState((prev) => ({
        ...prev,
        isOpen: true,
        status: 'ready',
        progress: 100,
        generatedAt: exportDate.toLocaleDateString('th-TH'),
        downloadUrl: prepared.url,
      }));
    }, 1200);
  };

  return (
    <TransferHistoryView
      summary={summary}
      filteredItems={filteredItems}
      paginatedItems={paginatedItems}
      loading={loading}
      error={error}
      rememberPreferences={rememberPreferences}
      searchTerm={searchTerm}
      statusFilter={statusFilter}
      dateFilterVal={dateFilterVal}
      fromBranchId={fromBranchId}
      toBranchId={toBranchId}
      fromWarehouseId={fromWarehouseId}
      toWarehouseId={toWarehouseId}
      fromBranchOptions={fromBranchOptions}
      toBranchOptions={toBranchOptions}
      fromWarehouseOptions={fromWarehouseOptions}
      toWarehouseOptions={toWarehouseOptions}
      selectedIds={selectedIds}
      selectedCount={selectedItems.length}
      allFilteredSelected={allFilteredSelected}
      selectedTransfer={selectedTransfer}
      exportState={exportState}
      currentPage={currentPage}
      pageSize={pageSize}
      onRefresh={handleRefresh}
      onSearchTermChange={setSearchTerm}
      onStatusFilterChange={setStatusFilter}
      onDateFilterChange={setDateFilterVal}
      onFromBranchChange={setFromBranchId}
      onToBranchChange={setToBranchId}
      onFromWarehouseChange={setFromWarehouseId}
      onToWarehouseChange={setToWarehouseId}
      onResetFilters={handleResetFilters}
      onToggleRowSelection={handleToggleRowSelection}
      onToggleSelectAll={handleToggleSelectAllFiltered}
      onOpenDetail={handleOpenDetail}
      onCloseDetail={handleCloseDetail}
      onExportSelected={handleExportSelected}
      onCloseExportPanel={closeExportPanel}
      onDownloadPreparedExport={downloadPreparedExport}
      onPageChange={setCurrentPage}
      onPageSizeChange={setPageSize}
    />
  );
}
