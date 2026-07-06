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

export { BRANCH_LOOKUP, PRODUCT_LOOKUP, VENDOR_LOOKUP, BRAND_LOOKUP, PRODUCT_CODE_HINT, COST_RIGHTS_NOTE, THAI_MONTHS };

export type NonMovingSortBy = 'product-code' | 'product-name' | 'last-date';

export type StockScope = 'stock-gt-0' | 'stock-eq-0' | 'stock-lt-0' | 'all';

export type PrinterType = 'dot-matrix' | 'laser';

export interface NonMovingReportFilter {
    productGroupCode: string;
    productGroupName: string;
    toProductCode: string;
    idleMonths: number;
    sortBy: NonMovingSortBy;
    stockScope: StockScope;
    printerType: PrinterType;
}

export const INITIAL_FILTER: NonMovingReportFilter = {
    productGroupCode: '',
    productGroupName: '',
    toProductCode: '',
    idleMonths: 3,
    sortBy: 'product-code',
    stockScope: 'all',
    printerType: 'laser',
};

export const PRODUCT_GROUP_LOOKUP: Array<{ code: string; name: string }> = [];

export const SORT_BY_OPTIONS: Array<{ id: NonMovingSortBy; label: string }> = [
    { id: 'product-code', label: 'ตามรหัสสินค้า' },
    { id: 'product-name', label: 'ตามชื่อสินค้า' },
    { id: 'last-date', label: 'ตามวันที่ล่าสุด' },
];

export const STOCK_SCOPE_OPTIONS: Array<{ id: StockScope; label: string }> = [
    { id: 'stock-gt-0', label: '>0' },
    { id: 'stock-eq-0', label: '=0' },
    { id: 'stock-lt-0', label: '<0' },
    { id: 'all', label: 'All' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
