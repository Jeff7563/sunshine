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

export { PRODUCT_LOOKUP, VENDOR_LOOKUP, BRAND_LOOKUP, PRODUCT_CODE_HINT, COST_RIGHTS_NOTE, THAI_MONTHS };

const today = new Date().toISOString().split('T')[0] ?? '';

export type AdjustmentSortBy = 'doc-no' | 'product-code' | 'doc-date';

export type PrinterType = 'dot-matrix' | 'laser';

export interface AdjustmentReportFilter {
    branchCode: string;
    branchName: string;
    fromDate: string;
    toDate: string;
    productGroupCode: string;
    productGroupName: string;
    sortBy: AdjustmentSortBy;
    printerType: PrinterType;
}

export const INITIAL_FILTER: AdjustmentReportFilter = {
    branchCode: '',
    branchName: '',
    fromDate: today,
    toDate: today,
    productGroupCode: '',
    productGroupName: '',
    sortBy: 'doc-no',
    printerType: 'dot-matrix',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_GROUP_LOOKUP: Array<{ code: string; name: string }> = [];

export const SORT_BY_OPTIONS: Array<{ id: AdjustmentSortBy; label: string }> = [
    { id: 'doc-no', label: 'เลขที่เอกสาร' },
    { id: 'product-code', label: 'รหัสสินค้า' },
    { id: 'doc-date', label: 'วันที่เอกสาร' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
