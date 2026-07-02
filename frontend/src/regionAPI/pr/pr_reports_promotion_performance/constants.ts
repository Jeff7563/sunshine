import {
  BRANCH_LOOKUP,
  BRAND_LOOKUP,
  COST_RIGHTS_NOTE,
  PRINTER_OPTIONS,
  PRODUCT_CODE_HINT,
  PRODUCT_GROUP_LOOKUP,
  PRODUCT_LOOKUP,
  THAI_MONTHS,
  VENDOR_LOOKUP,
  type PrinterType,
} from '@/regionAPI/pr/shared';

export { PRODUCT_GROUP_LOOKUP, PRODUCT_LOOKUP, VENDOR_LOOKUP, BRAND_LOOKUP, PRODUCT_CODE_HINT, COST_RIGHTS_NOTE, THAI_MONTHS };

const today = new Date().toISOString().split('T')[0] ?? '';

export type SortByType = 'campaign-name' | 'start-date';
export type PrinterType = 'dot-matrix' | 'laser';

export interface PromotionPerformanceFilter {
    campaignName: string;
    branchCode: string;
    branchName: string;
    customerGroup: string;
    vehicleBrand: string;
    fromDate: string;
    toDate: string;
    sortBy: SortByType;
    printerType: PrinterType;
}

export const INITIAL_FILTER: PromotionPerformanceFilter = {
    campaignName: '',
    branchCode: '',
    branchName: '',
    customerGroup: '',
    vehicleBrand: '',
    fromDate: today,
    toDate: today,
    sortBy: 'campaign-name',
    printerType: 'laser',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];

export const SORT_BY_OPTIONS: Array<{ id: SortByType; label: string }> = [
    { id: 'campaign-name', label: 'ชื่อแคมเปญ' },
    { id: 'start-date', label: 'วันที่เริ่ม' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
