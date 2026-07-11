import type { ReceiveHistoryFilters, ReceiveHistoryRow } from './receiveHistoryUtils';

function matchesDate(receiveDate: string | undefined, dateFrom: string, dateTo: string): boolean {
  if (!dateFrom && !dateTo) return true;
  const rDate = (receiveDate || '').split('T')[0] ?? '';
  if (!rDate) return !dateFrom && !dateTo;
  if (dateFrom && rDate < dateFrom) return false;
  if (dateTo && rDate > dateTo) return false;
  return true;
}

function matchesCheckbox(selected: string[], value: string | undefined): boolean {
  if (selected.length === 0) return true;
  return selected.includes(value || '');
}

export function filterReceiveHistoryRows(
  rows: ReceiveHistoryRow[],
  filters: ReceiveHistoryFilters,
): ReceiveHistoryRow[] {
  const term = filters.searchTerm.trim().toLowerCase();

  return rows.filter(({ receiveItem, vehicle }) => {
    const rId = receiveItem.receive_id || '';
    const sId = receiveItem.supplier_id || '';
    const cName = receiveItem.creditor_name || '';
    const dNo = receiveItem.delivery_no || '';
    const chassis = vehicle.chassis_no || '';
    const brand = vehicle.brand || '';

    const matchesSearch =
      !term ||
      rId.toLowerCase().includes(term) ||
      sId.toLowerCase().includes(term) ||
      cName.toLowerCase().includes(term) ||
      dNo.toLowerCase().includes(term) ||
      chassis.toLowerCase().includes(term) ||
      brand.toLowerCase().includes(term) ||
      (vehicle.model_desc || '').toLowerCase().includes(term);

    const matchesStatus =
      filters.statusFilter === 'all' || receiveItem.status === filters.statusFilter;

    const matchesDateRange = matchesDate(receiveItem.receive_date, filters.dateFrom, filters.dateTo);

    const itemCondition = receiveItem.condition || vehicle.condition || '';
    const matchesCondition = matchesCheckbox(filters.conditions, itemCondition);

    const matchesBrand = matchesCheckbox(filters.brands, vehicle.brand);

    const sourceVal = vehicle.vehicle_source || receiveItem.vehicle_source || '';
    const matchesSource = matchesCheckbox(filters.sources, sourceVal);

    const categoryVal = vehicle.source_from || receiveItem.source_from || '';
    const matchesCategory = matchesCheckbox(filters.categories, categoryVal);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesDateRange &&
      matchesCondition &&
      matchesBrand &&
      matchesSource &&
      matchesCategory
    );
  });
}

/** Unique bills from filtered vehicle rows */
export function uniqueBillsFromRows(rows: ReceiveHistoryRow[]) {
  const map = new Map<number, ReceiveHistoryRow['receiveItem']>();
  rows.forEach((r) => map.set(r.receiveItem.id, r.receiveItem));
  return Array.from(map.values());
}
