import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';

export interface TransferHistoryDateFilter {
  from: string | null;
  to: string | null;
}

export function computeTransferHistorySummary(items: StockTransferItem[]) {
  const totalTransfers = items.length;
  const totalVehicles = items.reduce((sum, i) => sum + (i.vehicles?.length || 0), 0);
  const completed = items.filter((i) => i.status === 'completed').length;
  const cancelled = items.filter((i) => i.status === 'cancelled').length;
  return { totalTransfers, totalVehicles, completed, cancelled };
}

export function filterTransferHistoryItems(
  items: StockTransferItem[],
  searchTerm: string,
  statusFilter: string,
  dateFilterVal: TransferHistoryDateFilter,
): StockTransferItem[] {
  return items
    .filter((item) => statusFilter === 'all' || item.status === statusFilter)
    .filter((item) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase().trim();
      return (
        item.transfer_no.toLowerCase().includes(q) ||
        item.transfer_date.toLowerCase().includes(q) ||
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
    });
}
