import type { StockStatus } from '@/regionAPI/st/st_stock_shared/types';

/** สถานะที่ใช้บ่อยในหน้าเรียกเก็บ — map จาก stock_status ในระบบ */
export const RECALL_STOCK_STATUS_LABELS: Record<string, string> = {
  พร้อมขาย: 'พร้อมขาย',
  'Ready for Sale': 'พร้อมขาย',
  'In Stock': 'พร้อมขาย',
  รับเทิร์น: 'เทิร์น',
  รถคืน: 'ยึด',
  จองแล้ว: 'จองแล้ว',
  ขายแล้ว: 'ขายแล้ว',
  ประมูล: 'ประมูล',
  รับซื้อ: 'รับซื้อ',
};

export const RECALL_STATUS_CHECKBOX_OPTIONS = [
  { value: 'พร้อมขาย', label: 'พร้อมขาย' },
  { value: 'รับเทิร์น', label: 'เทิร์น' },
  { value: 'รถคืน', label: 'ยึด' },
] as const;

export function recallStockStatusLabel(status?: StockStatus | string): string {
  if (!status) return '-';
  return RECALL_STOCK_STATUS_LABELS[status] ?? status;
}

export function matchesRecallStatusFilter(
  stockStatus: StockStatus | string | undefined,
  filter: string,
): boolean {
  if (filter === 'all') return true;
  if (!stockStatus) return false;
  if (filter === 'พร้อมขาย') {
    return stockStatus === 'พร้อมขาย' || stockStatus === 'Ready for Sale' || stockStatus === 'In Stock';
  }
  return stockStatus === filter;
}

/** กรองสถานะแบบ multi-select — ไม่เลือก = แสดงทั้งหมด */
export function matchesRecallStatusFilters(
  stockStatus: StockStatus | string | undefined,
  selectedFilters: string[],
): boolean {
  if (selectedFilters.length === 0) return true;
  return selectedFilters.some((f) => matchesRecallStatusFilter(stockStatus, f));
}

export function matchesRecallWarehouseFilters(
  warehouseId: string | undefined,
  selectedWarehouses: string[],
): boolean {
  if (selectedWarehouses.length === 0) return true;
  if (!warehouseId || warehouseId === '-') return true;
  return selectedWarehouses.includes(warehouseId);
}

export function buildRecallStatusFilterOptions(
  vehicles: { stock_status?: StockStatus | string }[],
): { value: string; label: string }[] {
  const seen = new Map<string, string>();
  for (const v of vehicles) {
    const raw = v.stock_status;
    if (!raw) continue;
    if (!seen.has(String(raw))) {
      seen.set(String(raw), recallStockStatusLabel(raw));
    }
  }
  return Array.from(seen.entries())
    .sort((a, b) => a[1].localeCompare(b[1], 'th'))
    .map(([value, label]) => ({ value, label }));
}

/** กรองแบบ multi-select สำหรับ string field — ไม่เลือก = แสดงทั้งหมด */
export function matchesRecallFieldFilters(
  value: string | undefined,
  selectedFilters: string[],
): boolean {
  if (selectedFilters.length === 0) return true;
  if (!value) return false;
  return selectedFilters.includes(value);
}
