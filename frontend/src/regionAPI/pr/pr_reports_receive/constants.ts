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

export type ReportFormat = 'itemized' | 'summary-invoice' | 'summary-group';

export type ReceiveSortBy = 'receipt-no' | 'product-code';

export type ReceiveScope = 'normal' | 'transfer-from-branch' | 'all';

export type PrinterType = 'dot-matrix' | 'laser';

export interface ReceiveReportFilter {
    branchCode: string;
    branchName: string;
    creditorCode: string;
    creditorName: string;
    fromDate: string;
    toDate: string;
    fromProductCode: string;
    toProductCode: string;
    productGroupCode: string;
    productGroupName: string;
    reportScope: ReceiveScope;
    reportFormat: ReportFormat;
    sortBy: ReceiveSortBy;
    printerType: PrinterType;
}

export const INITIAL_FILTER: ReceiveReportFilter = {
    branchCode: '',
    branchName: '',
    creditorCode: '',
    creditorName: '',
    fromDate: today,
    toDate: today,
    fromProductCode: '',
    toProductCode: '',
    productGroupCode: '',
    productGroupName: '',
    reportScope: 'normal',
    reportFormat: 'summary-invoice',
    sortBy: 'receipt-no',
    printerType: 'laser',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const CREDITOR_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_GROUP_LOOKUP: Array<{ code: string; name: string }> = [];

export const REPORT_SCOPE_OPTIONS: Array<{ id: ReceiveScope; label: string }> = [
    { id: 'normal', label: 'รับเข้าปกติ' },
    { id: 'transfer-from-branch', label: 'รับโอน' },
    { id: 'all', label: 'ทั้งหมด' },
];

export const REPORT_FORMAT_OPTIONS: Array<{ id: ReportFormat; label: string }> = [
    { id: 'itemized', label: 'แจงรายการ' },
    { id: 'summary-invoice', label: 'สรุปตาม Invoice' },
    { id: 'summary-group', label: 'สรุปตามกลุ่มสินค้า' },
];

export const SORT_BY_OPTIONS: Array<{ id: ReceiveSortBy; label: string }> = [
    { id: 'receipt-no', label: 'เลขที่ใบรับ' },
    { id: 'product-code', label: 'รหัสสินค้า' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
