const now = new Date();

export interface StockBalanceFilter {
    branchCode: string;
    branchName: string;
    stockMonth: number;
    stockYear: number;
    partCode: string;
    brandCode: string;
    groupCode: string;
    productName: string;
}

export interface StockBalanceRecord {
    id: number;
    branchCode: string;
    productCode: string;
    productName: string;
    onhandQty: number;
    availableQty: number;
    brand: string;
    model: string;
    sellPrice1: number;
    sellPrice2: number;
    sellPrice3: number;
    sellPrice4: number;
    storageLocation: string;
    substituteProduct: string;
    net: number;
    productGroup: string;
    pendingReceiptQty: number;
}

export const INITIAL_FILTER: StockBalanceFilter = {
    branchCode: '',
    branchName: '',
    stockMonth: now.getMonth() + 1,
    stockYear: now.getFullYear(),
    partCode: '',
    brandCode: '',
    groupCode: '',
    productName: '',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const PART_LOOKUP: Array<{ code: string; name: string }> = [];
export const BRAND_LOOKUP: Array<{ code: string; name: string }> = [];
export const GROUP_LOOKUP: Array<{ code: string; name: string }> = [];
export const STOCK_BALANCE_RECORDS: StockBalanceRecord[] = [];

export const formatAmount = (value: number) =>
    value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
