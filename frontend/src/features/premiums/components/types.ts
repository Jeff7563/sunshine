export interface PendingGiftRecord {
    id: number | string;
    ref: string;
    code: string;
    customer?: string;
    qty: number;
    due: string;
    status: string;
    alertReason?: string;
    expectedStockDate?: string;
}

export interface SaleRecord {
    id: number | string;
    code: string;
    item: string;
    qty: number;
    status: string;
    source: string;
    createdAt: string;
}
