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

export { VENDOR_LOOKUP, PRODUCT_CODE_HINT, COST_RIGHTS_NOTE, THAI_MONTHS };

const today = new Date().toISOString().split('T')[0] ?? '';

export type PrinterType = 'dot-matrix' | 'laser';

export type SalesScope = 'showroom' | 'service-center' | 'paint-center' | 'all';

export interface GiveawaySalesReportFilter {
    branchCode: string;
    branchName: string;
    customerCode: string;
    customerName: string;
    fromDate: string;
    toDate: string;
    fromProductCode: string;
    toProductCode: string;
    fromProductGroupCode: string;
    fromProductGroupName: string;
    toProductGroupCode: string;
    brandCode: string;
    brandName: string;
    salesScope: SalesScope;
    printerType: PrinterType;
}

export const INITIAL_FILTER: GiveawaySalesReportFilter = {
    branchCode: '',
    branchName: '',
    customerCode: '',
    customerName: '',
    fromDate: today,
    toDate: today,
    fromProductCode: '',
    toProductCode: '',
    fromProductGroupCode: '',
    fromProductGroupName: '',
    toProductGroupCode: '',
    brandCode: '',
    brandName: '',
    salesScope: 'all',
    printerType: 'laser',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const CUSTOMER_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_GROUP_LOOKUP: Array<{ code: string; name: string }> = [];
export const BRAND_LOOKUP: Array<{ code: string; name: string }> = [];

export const SALES_SCOPE_OPTIONS: Array<{ id: SalesScope; label: string }> = [
    { id: 'showroom', label: 'เฉพาะหน้าร้าน' },
    { id: 'service-center', label: 'เฉพาะศูนย์บริการ' },
    { id: 'paint-center', label: 'เฉพาะศูนย์สี' },
    { id: 'all', label: 'รวมทั้งหมด' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];

export interface GiveawaySalesReportRecord {
    id: number | string;
    saleDate: string;
    invoiceNo: string;
    customerCode: string;
    customerName: string;
    productCode: string;
    productName: string;
    quantity: number;
    amount: number;
}
