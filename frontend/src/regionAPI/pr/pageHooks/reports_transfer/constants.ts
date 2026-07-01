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

export { VENDOR_LOOKUP, BRAND_LOOKUP, PRODUCT_CODE_HINT, COST_RIGHTS_NOTE, THAI_MONTHS };

const today = new Date().toISOString().split('T')[0] ?? '';

export type ReportFormat = 'itemized' | 'summary-transfer' | 'summary-group';

export type TransferSortBy = 'transfer-no' | 'product-code';

export type TransferScope = 'warehouse' | 'branch' | 'all';

export type PrinterType = 'dot-matrix' | 'laser';

export interface TransferReportFilter {
    branchCode: string;
    branchName: string;
    fromWarehouseCode: string;
    fromWarehouseName: string;
    toWarehouseCode: string;
    toWarehouseName: string;
    fromDate: string;
    toDate: string;
    fromProductCode: string;
    toProductCode: string;
    productGroupCode: string;
    productGroupName: string;
    reportScope: TransferScope;
    reportFormat: ReportFormat;
    sortBy: TransferSortBy;
    printerType: PrinterType;
}

export const INITIAL_FILTER: TransferReportFilter = {
    branchCode: '',
    branchName: '',
    fromWarehouseCode: '',
    fromWarehouseName: '',
    toWarehouseCode: '',
    toWarehouseName: '',
    fromDate: today,
    toDate: today,
    fromProductCode: '',
    toProductCode: '',
    productGroupCode: '',
    productGroupName: '',
    reportScope: 'warehouse',
    reportFormat: 'summary-transfer',
    sortBy: 'transfer-no',
    printerType: 'laser',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const WAREHOUSE_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_GROUP_LOOKUP: Array<{ code: string; name: string }> = [];

export const REPORT_SCOPE_OPTIONS: Array<{ id: TransferScope; label: string }> = [
    { id: 'warehouse', label: 'โอนระหว่างคลัง' },
    { id: 'branch', label: 'โอนระหว่างสาขา' },
    { id: 'all', label: 'ทั้งหมด' },
];

export const REPORT_FORMAT_OPTIONS: Array<{ id: ReportFormat; label: string }> = [
    { id: 'itemized', label: 'แจงรายการ' },
    { id: 'summary-transfer', label: 'สรุปตามใบโอน' },
    { id: 'summary-group', label: 'สรุปตามกลุ่มสินค้า' },
];

export const SORT_BY_OPTIONS: Array<{ id: TransferSortBy; label: string }> = [
    { id: 'transfer-no', label: 'เลขที่ใบโอน' },
    { id: 'product-code', label: 'รหัสสินค้า' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];

export interface TransferReportRecord {
    id: number | string;
    transferDate: string;
    transferNo: string;
    fromLocation: string;
    toLocation: string;
    productCode: string;
    productName: string;
    quantity: number;
    status: string;
}
