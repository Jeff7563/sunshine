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

export type ReturnFromType = 'retail-spare' | 'service-center' | 'all';
export type SortByType = 'return-no' | 'delivery-no';
export type PrinterType = 'dot-matrix' | 'laser';

export interface ReturnExchangeFilter {
    branchCode: string;
    branchName: string;
    customerId: string;
    fromReturnDate: string;
    toReturnDate: string;
    productCode: string;
    staffCode: string;
    returnFrom: ReturnFromType;
    sortBy: SortByType;
    printerType: PrinterType;
    notIssuedTaxInvoice: boolean;
}

export const INITIAL_FILTER: ReturnExchangeFilter = {
    branchCode: '',
    branchName: '',
    customerId: '',
    fromReturnDate: today,
    toReturnDate: today,
    productCode: '',
    staffCode: '',
    returnFrom: 'all',
    sortBy: 'return-no',
    printerType: 'laser',
    notIssuedTaxInvoice: false,
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];

export const RETURN_FROM_OPTIONS: Array<{ id: ReturnFromType; label: string }> = [
    { id: 'retail-spare', label: 'ขายอะไหล่หน้าร้าน' },
    { id: 'service-center', label: 'ศูนย์บริการ' },
    { id: 'all', label: 'ทั้งหมด' },
];

export const SORT_BY_OPTIONS: Array<{ id: SortByType; label: string }> = [
    { id: 'return-no', label: 'เลขที่รับคืน' },
    { id: 'delivery-no', label: 'เลขที่ใบส่งของ' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
