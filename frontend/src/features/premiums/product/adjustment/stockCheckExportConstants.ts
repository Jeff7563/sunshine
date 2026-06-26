export type ExportType = 'location' | 'group' | 'productCode' | 'brand';

export type StockFilter =
    | 'all'
    | 'gt0'
    | 'lt0'
    | 'eq0'
    | 'hasLocation'
    | 'onhNotAllo';

export interface StockCheckExportForm {
    exportNo: string;
    exportDate: string;
    branchCode: string;
    branchName: string;
    employeeCode: string;
    employeeName: string;
    exportType: ExportType;
    storageLocation: string;
    productGroup: string;
    productBrand: string;
    codeFrom: string;
    codeTo: string;
    stockFilter: StockFilter;
    excludeProductGroup: string;
}

export interface StockCheckExportRecord extends StockCheckExportForm {
    id: number;
    status: 'draft' | 'exported';
    progress: number;
    recordedAt: string;
}

export const toIsoDate = (date: Date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const INITIAL_STOCK_CHECK_EXPORT_FORM: StockCheckExportForm = {
    exportNo: '',
    exportDate: toIsoDate(),
    branchCode: '',
    branchName: '',
    employeeCode: '',
    employeeName: '',
    exportType: 'location',
    storageLocation: '',
    productGroup: '',
    productBrand: '',
    codeFrom: '',
    codeTo: '',
    stockFilter: 'all',
    excludeProductGroup: '',
};

export const EXPORT_TYPE_OPTIONS: Array<{ value: ExportType; label: string }> = [
    { value: 'location', label: 'ตามที่เก็บสินค้า' },
    { value: 'group', label: 'ตามกลุ่มสินค้า' },
    { value: 'productCode', label: 'ตามรหัสสินค้า' },
    { value: 'brand', label: 'ตามยี่ห้อ' },
];

export const STOCK_FILTER_OPTIONS: Array<{ value: StockFilter; label: string }> = [
    { value: 'all', label: 'ทั้งหมด' },
    { value: 'gt0', label: 'Stock > 0' },
    { value: 'lt0', label: 'Stock < 0' },
    { value: 'eq0', label: 'Stock = 0' },
    { value: 'hasLocation', label: 'ที่มีสถานที่เก็บ' },
    { value: 'onhNotAllo', label: 'ยอด Onh <> Allo' },
];
