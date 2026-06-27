export type CheckMethod = 'location' | 'group' | 'productCode';

export interface StockCountVarianceForm {
    docNo: string;
    docDate: string;
    branchCode: string;
    branchName: string;
    employeeCode: string;
    employeeName: string;
    remark: string;
    checkMethod: CheckMethod;
}

export interface StockCountVarianceItem {
    id: string;
    code: string;
    name: string;
    systemQty: number;
    countedQty: number;
    unitCost: number;
}

export interface StockCountVarianceRecord extends StockCountVarianceForm {
    id: number;
    items: StockCountVarianceItem[];
    recordedAt: string;
    status: 'draft' | 'confirmed';
}

export const toIsoDate = (date: Date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const INITIAL_STOCK_COUNT_VARIANCE_FORM: StockCountVarianceForm = {
    docNo: '',
    docDate: toIsoDate(),
    branchCode: '',
    branchName: '',
    employeeCode: '',
    employeeName: '',
    remark: '',
    checkMethod: 'location',
};

export const CHECK_METHOD_OPTIONS: Array<{ value: CheckMethod; label: string }> = [
    { value: 'location', label: 'ตามที่เก็บสินค้า' },
    { value: 'group', label: 'ตามกลุ่มสินค้า' },
    { value: 'productCode', label: 'ตามรหัสสินค้า' },
];

export const calcDifference = (item: StockCountVarianceItem) =>
    Number(item.countedQty || 0) - Number(item.systemQty || 0);

export const calcDiffValue = (item: StockCountVarianceItem) =>
    calcDifference(item) * Number(item.unitCost || 0);
