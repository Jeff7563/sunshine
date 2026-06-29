const today = new Date().toISOString().split('T')[0] ?? '';

export type MovementReportOption = 'payable' | 'balance';

export type PrinterType = 'dot-matrix' | 'laser';

export interface MovementReportFilter {
    fromDate: string;
    toDate: string;
    productGroupCode: string;
    productGroupName: string;
    branchCode: string;
    branchName: string;
    fromProductCode: string;
    toProductCode: string;
    reportOption: MovementReportOption;
    printerType: PrinterType;
    onlyMovementInMonth: boolean;
}

export const INITIAL_FILTER: MovementReportFilter = {
    fromDate: today,
    toDate: today,
    productGroupCode: '',
    productGroupName: '',
    branchCode: '',
    branchName: '',
    fromProductCode: '',
    toProductCode: '',
    reportOption: 'payable',
    printerType: 'dot-matrix',
    onlyMovementInMonth: false,
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_GROUP_LOOKUP: Array<{ code: string; name: string }> = [];

export const REPORT_OPTION_CHOICES: Array<{ id: MovementReportOption; label: string }> = [
    { id: 'payable', label: 'รายงานตามยอดจ่ายได้' },
    { id: 'balance', label: 'รายงานตามยอดคงเหลือ' },
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];

export const PRODUCT_CODE_HINT =
    '** ระบุรหัสสินค้าเต็ม หรือ เฉพาะอักษรตัวแรก **';
