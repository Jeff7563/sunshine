import type { StockRepairItem, RepairLineItem } from '@/regionAPI/st/st_stock_repair/types';

export interface RepairHistoryFilters {
  searchTerm: string;
  dateFrom: string;
  dateTo: string;
  grades: string[];
  brands: string[];
  models: string[];
  subModels: string[];
  statuses: string[];
}

export interface RepairFilterOptions {
  gradeOptions: string[];
  brandOptions: string[];
  modelOptions: string[];
  subModelOptions: string[];
}

export interface RepairItemTotals {
  beforeVat: number;
  vat: number;
  total: number;
}

export const REPAIR_STATUS_OPTIONS = [
  { value: 'completed', label: 'บันทึกแล้ว' },
  { value: 'pending', label: 'รอดำเนินการ' },
  { value: 'repairing', label: 'กำลังซ่อม' },
  { value: 'cancelled', label: 'ยกเลิก' },
] as const;

export const defaultRepairHistoryFilters = (): RepairHistoryFilters => ({
  searchTerm: '',
  dateFrom: '',
  dateTo: '',
  grades: [],
  brands: [],
  models: [],
  subModels: [],
  statuses: [],
});

const uniqSorted = (values: (string | undefined)[]): string[] =>
  [...new Set(values.filter((v): v is string => Boolean(v?.trim())))].sort((a, b) =>
    a.localeCompare(b, 'th'),
  );

export const buildRepairFilterOptions = (
  items: StockRepairItem[],
  masterGrades: { name: string }[] = [],
): RepairFilterOptions => {
  const gradeFromItems = uniqSorted(items.map((i) => i.vehicle_grade));
  const gradeFromMaster = masterGrades.map((g) => g.name).filter(Boolean);
  const gradeOptions = [...new Set([...gradeFromMaster, ...gradeFromItems])].sort((a, b) =>
    a.localeCompare(b, 'th'),
  );

  return {
    gradeOptions,
    brandOptions: uniqSorted(items.map((i) => i.brand)),
    modelOptions: uniqSorted(items.map((i) => i.model_name)),
    subModelOptions: uniqSorted(items.map((i) => i.model_desc)),
  };
};

export const computeRepairLineSubtotal = (items: RepairLineItem[] = []): number =>
  items.reduce((s, l) => s + (l.quantity || 0) * (l.unit_cost || 0), 0);

export const computeRepairItemTotals = (item: StockRepairItem): RepairItemTotals => {
  const beforeVat = computeRepairLineSubtotal(item.repair_items);
  const rate = item.vat_rate ?? 7;
  const vat = Math.round(beforeVat * (rate / 100) * 100) / 100;
  return { beforeVat, vat, total: beforeVat + vat };
};

export const computeRepairHistoryTotals = (items: StockRepairItem[]) =>
  items.reduce(
    (acc, item) => {
      const t = computeRepairItemTotals(item);
      return {
        beforeVat: acc.beforeVat + t.beforeVat,
        vat: acc.vat + t.vat,
        total: acc.total + t.total,
      };
    },
    { beforeVat: 0, vat: 0, total: 0 },
  );

const matchesCheckbox = (value: string | undefined, selected: string[]): boolean => {
  if (selected.length === 0) return true;
  return selected.includes(value || '');
};

export const filterRepairHistoryItems = (
  items: StockRepairItem[],
  filters: RepairHistoryFilters,
): StockRepairItem[] => {
  const q = filters.searchTerm.trim().toLowerCase();

  return items.filter((item) => {
    if (q) {
      const matchesSearch =
        (item.job_no || '').toLowerCase().includes(q) ||
        (item.chassis_no || '').toLowerCase().includes(q) ||
        (item.brand || '').toLowerCase().includes(q) ||
        (item.model_desc || '').toLowerCase().includes(q) ||
        (item.model_name || '').toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }

    if (filters.statuses.length > 0 && !filters.statuses.includes(item.current_status)) {
      return false;
    }

    if (filters.dateFrom && item.record_date) {
      const rDate = item.record_date.split('T')[0] ?? '';
      if (rDate < filters.dateFrom) return false;
    }
    if (filters.dateTo && item.record_date) {
      const rDate = item.record_date.split('T')[0] ?? '';
      if (rDate > filters.dateTo) return false;
    }

    if (!matchesCheckbox(item.vehicle_grade, filters.grades)) return false;
    if (!matchesCheckbox(item.brand, filters.brands)) return false;
    if (!matchesCheckbox(item.model_name, filters.models)) return false;
    if (!matchesCheckbox(item.model_desc, filters.subModels)) return false;

    return true;
  });
};
