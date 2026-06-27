const today = new Date().toISOString().split('T')[0] ?? '';

export interface StockInTransitFilter {
    fromBranchCode: string;
    fromBranchName: string;
    toBranchCode: string;
    toBranchName: string;
    productFromCode: string;
    productToCode: string;
    fromDate: string;
    toDate: string;
}

export interface StockInTransitRecord {
    id: number;
    fromBranch: string;
    toBranch: string;
    productCode: string;
    productName: string;
    transferQty: number;
    transferEmployee: string;
    transferDate: string;
    transferDocNo: string;
}

export const INITIAL_FILTER: StockInTransitFilter = {
    fromBranchCode: '',
    fromBranchName: '',
    toBranchCode: '',
    toBranchName: '',
    productFromCode: '',
    productToCode: '',
    fromDate: today,
    toDate: today,
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const PRODUCT_LOOKUP: Array<{ code: string; name: string }> = [];
export const STOCK_IN_TRANSIT_RECORDS: StockInTransitRecord[] = [];

export const FILTER_HINT =
    'หากไม่ระบุสาขาโอนย้าย หรือ สาขารับโอน หมายถึงทั้งหมดที่ยังไม่รับโอน';
