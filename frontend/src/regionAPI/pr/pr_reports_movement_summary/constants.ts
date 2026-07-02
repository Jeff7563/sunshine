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

export type PrinterType = 'dot-matrix' | 'laser';

export interface MovementSummaryFilter {
    branchCode: string;
    branchName: string;
    fromDate: string;
    toDate: string;
    printerType: PrinterType;
}

export const INITIAL_FILTER: MovementSummaryFilter = {
    branchCode: '',
    branchName: '',
    fromDate: today,
    toDate: today,
    printerType: 'laser',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
