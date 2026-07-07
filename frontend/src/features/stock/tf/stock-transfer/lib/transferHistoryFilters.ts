import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';

export interface TransferHistoryDateFilter {
  from: string | null;
  to: string | null;
}

export interface TransferHistoryFilterState {
  searchTerm: string;
  statusFilter: string;
  dateFilterVal: TransferHistoryDateFilter;
  fromBranchId: string;
  toBranchId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
}

export function computeTransferHistorySummary(items: StockTransferItem[]) {
  const totalTransfers = items.length;
  const totalVehicles = items.reduce((sum, i) => sum + (i.vehicles?.length || 0), 0);
  const completed = items.filter((i) => i.status === 'completed' || i.status === 'approved' || i.status === 'received').length;
  const cancelled = items.filter((i) => i.status === 'cancelled').length;
  return { totalTransfers, totalVehicles, completed, cancelled };
}

const matchesSelectFilter = (actualValue: string | number | null | undefined, filterValue: string) => {
  if (!filterValue || filterValue === 'all') return true;
  return String(actualValue ?? '') === filterValue;
};

export function filterTransferHistoryItems(
  items: StockTransferItem[],
  filters: TransferHistoryFilterState,
): StockTransferItem[] {
  const {
    searchTerm,
    statusFilter,
    dateFilterVal,
    fromBranchId,
    toBranchId,
    fromWarehouseId,
    toWarehouseId,
  } = filters;

  return items
    .filter((item) => {
      if (statusFilter === 'all') return true;
      if (statusFilter === 'completed') {
        return item.status === 'completed' || item.status === 'approved' || item.status === 'received';
      }
      return item.status === statusFilter;
    })
    .filter((item) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase().trim();
      return (
        item.transfer_no.toLowerCase().includes(q) ||
        item.transfer_date.toLowerCase().includes(q) ||
        (item.from_branch_name || '').toLowerCase().includes(q) ||
        (item.to_branch_name || '').toLowerCase().includes(q) ||
        (item.from_warehouse_name || '').toLowerCase().includes(q) ||
        (item.to_warehouse_name || '').toLowerCase().includes(q) ||
        item.vehicles.some((v) => v.chassis_no.toLowerCase().includes(q))
      );
    })
    .filter((item) => {
      if (dateFilterVal.from && item.transfer_date < dateFilterVal.from) {
        return false;
      }
      if (dateFilterVal.to && item.transfer_date > dateFilterVal.to) {
        return false;
      }
      return true;
    })
    .filter((item) => {
      return (
        matchesSelectFilter(item.from_branch_id, fromBranchId) &&
        matchesSelectFilter(item.to_branch_id, toBranchId) &&
        matchesSelectFilter(item.from_warehouse_id, fromWarehouseId) &&
        matchesSelectFilter(item.to_warehouse_id, toWarehouseId)
      );
    });
}
