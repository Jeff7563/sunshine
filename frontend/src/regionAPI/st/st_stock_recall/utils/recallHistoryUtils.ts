import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';

export type RecallDoneFilter = 'all' | 'pending' | 'done';

export interface RecallHistoryFilters {
  searchTerm: string;
  dateFrom: string;
  dateTo: string;
  doneFilter: RecallDoneFilter;
}

export function defaultRecallHistoryFilters(): RecallHistoryFilters {
  return {
    searchTerm: '',
    dateFrom: '',
    dateTo: '',
    doneFilter: 'pending',
  };
}

const DONE_STATUSES = new Set<RecallHistoryItem['status']>(['completed', 'cancelled']);

export function isRecallDone(status: RecallHistoryItem['status']): boolean {
  return DONE_STATUSES.has(status);
}

/** ยังไม่ดำเนินการ — ทุกสถานะที่ไม่ใช่ completed/cancelled */
export function isRecallPending(status: RecallHistoryItem['status']): boolean {
  return !isRecallDone(status);
}

export function canEditRecallItem(status: RecallHistoryItem['status']): boolean {
  return isRecallPending(status);
}

export function filterRecallByDoneFilter(
  items: RecallHistoryItem[],
  doneFilter: RecallDoneFilter,
): RecallHistoryItem[] {
  if (doneFilter === 'all') return items;
  if (doneFilter === 'pending') return items.filter((i) => isRecallPending(i.status));
  return items.filter((i) => isRecallDone(i.status));
}

export function filterRecallHistoryItems(
  items: RecallHistoryItem[],
  filters: RecallHistoryFilters,
): RecallHistoryItem[] {
  return filterRecallByDoneFilter(items, filters.doneFilter).filter((item) => {
    const q = filters.searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.recall_no.toLowerCase().includes(q) ||
      item.from_branch_name.toLowerCase().includes(q) ||
      item.created_by.toLowerCase().includes(q);
    let matchesDate = true;
    if (filters.dateFrom) matchesDate = matchesDate && item.recall_date >= filters.dateFrom;
    if (filters.dateTo) matchesDate = matchesDate && item.recall_date <= filters.dateTo;
    return matchesSearch && matchesDate;
  });
}

export function countRecallByDoneFilter(
  items: RecallHistoryItem[],
  doneFilter: RecallDoneFilter,
): number {
  return filterRecallByDoneFilter(items, doneFilter).length;
}

export function recallStatusLabel(status: RecallHistoryItem['status']): string {
  if (status === 'completed') return 'ดำเนินการแล้ว';
  if (status === 'branch_acknowledged') return 'สาขารับทราบแล้ว';
  if (status === 'hq_requested') return 'HQ เรียกเก็บ';
  if (status === 'pending') return 'รอดำเนินการ';
  if (status === 'cancelled') return 'ยกเลิก';
  return status;
}

export function recallStatusBadgeType(
  status?: RecallHistoryItem['status'] | string,
): 'pending' | 'completed' | 'cancelled' | 'approved' | 'draft' {
  if (status === 'cancelled') return 'cancelled';
  if (status === 'completed') return 'completed';
  if (status === 'branch_acknowledged') return 'approved';
  if (!status) return 'draft';
  return 'pending';
}

export function recallDocumentStatusLabel(
  status?: RecallHistoryItem['status'] | string,
  options?: { isNew?: boolean },
): string {
  if (options?.isNew) return 'แบบร่าง';
  if (!status) return 'แบบร่าง';
  return recallStatusLabel(status as RecallHistoryItem['status']);
}
