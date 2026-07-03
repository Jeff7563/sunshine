export type ReportOption = 'payable' | 'balance';

export interface ProductMovementFilter {
    branchCode: string;
    branchName: string;
    productCode: string;
    productName: string;
    fromDate: string;
    toDate: string;
    reportOption: ReportOption;
}

export interface ProductMovementRecord {
    id: number;
    date: string;
    receivedQty: number | null;
    issuedQty: number | null;
    docNo: string;
    cost: number;
    employeeCode: string;
    customerCode: string;
    jobNo: string;
    sellPrice: number;
    status: string;
    userId: string;
    workDateTime: string;
}

export const INITIAL_FILTER: ProductMovementFilter = {
    branchCode: '',
    branchName: '',
    productCode: '',
    productName: '',
    fromDate: '',
    toDate: '',
    reportOption: 'payable',
};

export const MOVEMENT_STATUS_LEGEND: Array<{ code: string; label: string }> = [
    { code: '1', label: 'การขายสด' },
    { code: '2', label: 'การขายเชื่อ' },
    { code: '3', label: 'เบิกเข้าศูนย์บริการ' },
    { code: '4', label: 'การซื้อสด' },
    { code: '5', label: 'การซื้อเชื่อ' },
    { code: '6', label: 'ส่งคืนผู้จำหน่าย' },
    { code: '7', label: 'รับคืนจากลูกค้า' },
    { code: '9', label: 'การปรับยอด' },
    { code: 'T', label: 'โอนย้ายให้สาขา' },
    { code: 'R', label: 'รับโอนจากสาขา' },
    { code: 'E', label: 'รับคืนสินค้าจากการเบิก+แถม' },
    { code: 'D', label: 'รับคืน/ลดหนี้อุปกรณ์+แถม' },
];

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_LOOKUP: Array<{ code: string; name: string }> = [];
export const MOVEMENT_RECORDS: ProductMovementRecord[] = [];
