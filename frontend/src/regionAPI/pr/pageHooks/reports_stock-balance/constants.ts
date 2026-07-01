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

export { PRODUCT_CODE_HINT };

const now = new Date();

export const THAI_MONTHS = [
    'มกราคม',
    'กุมภาพันธ์',
    'มีนาคม',
    'เมษายน',
    'พฤษภาคม',
    'มิถุนายน',
    'กรกฎาคม',
    'สิงหาคม',
    'กันยายน',
    'ตุลาคม',
    'พฤศจิกายน',
    'ธันวาคม',
];

export type ReportScope =
    | 'all'
    | 'stock-gt-0'
    | 'stock-lt-0'
    | 'stock-eq-0'
    | 'with-location'
    | 'onh-ne-allo'
    | 'cost-lte-0';

export type SortBy =
    | 'product-code'
    | 'group-code'
    | 'model-code'
    | 'storage-location'
    | 'vendor';

export type PrinterType = 'dot-matrix' | 'laser';

export interface StockBalanceReportFilter {
    branchCode: string;
    branchName: string;
    productGroupCode: string;
    productGroupName: string;
    asOfMonth: number;
    asOfYear: number;
    fromProductCode: string;
    toProductCode: string;
    storageLocation: string;
    vendorCode: string;
    vendorName: string;
    priceLevel: number;
    model: string;
    brandCode: string;
    brandName: string;
    reportScope: ReportScope;
    sortBy: SortBy;
    printerType: PrinterType;
    excludeOnhAlloZero: boolean;
    excludeConsumables: boolean;
    hideAccountingValue: boolean;
}

export const INITIAL_FILTER: StockBalanceReportFilter = {
    branchCode: '',
    branchName: '',
    productGroupCode: '',
    productGroupName: '',
    asOfMonth: now.getMonth() + 1,
    asOfYear: now.getFullYear(),
    fromProductCode: '',
    toProductCode: '',
    storageLocation: '',
    vendorCode: '',
    vendorName: '',
    priceLevel: 1,
    model: '',
    brandCode: '',
    brandName: '',
    reportScope: 'all',
    sortBy: 'product-code',
    printerType: 'dot-matrix',
    excludeOnhAlloZero: false,
    excludeConsumables: false,
    hideAccountingValue: false,
};

export const COST_RIGHTS_NOTE =
    '*** สิทธิการเห็นต้นทุน ขึ้นอยู่กับ Password ที่ Set ไว้ ***';

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_GROUP_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_LOOKUP: Array<{ code: string; name: string }> = [];
export const VENDOR_LOOKUP: Array<{ code: string; name: string }> = [];
export const BRAND_LOOKUP: Array<{ code: string; name: string }> = [];

export const REPORT_SCOPE_OPTIONS: Array<{ id: ReportScope; label: string }> = [
    { id: 'all', label: 'ทั้งหมด' },
    { id: 'stock-gt-0', label: 'Stock > 0' },
    { id: 'stock-lt-0', label: 'Stock < 0' },
    { id: 'stock-eq-0', label: 'Stock = 0' },
    { id: 'with-location', label: 'ที่มีสถานที่เก็บ' },
    { id: 'onh-ne-allo', label: 'ยอด Onh<>Allo' },
    { id: 'cost-lte-0', label: 'ต้นทุน <= 0' },
];

export const SORT_BY_OPTIONS: Array<{ id: SortBy; label: string }> = [
    { id: 'product-code', label: 'รหัสสินค้า' },
    { id: 'group-code', label: 'รหัสกลุ่มสินค้า' },
    { id: 'model-code', label: 'รหัสรุ่นสินค้า' },
    { id: 'storage-location', label: 'ที่เก็บสินค้า' },
    { id: 'vendor', label: 'Vendor' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
