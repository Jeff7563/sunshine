import type { ComponentType } from 'react';

export type StockMenuKey =
    | 'sell-gifts'
    | 'pending-allocation'
    | 'transfer-receive'
    | 'reports'
    | 'non-moving';

export interface StockMenu {
    key: StockMenuKey;
    title: string;
    description: string;
    tags: string[];
    icon: ComponentType<{ size?: number; className?: string }>;
}

export interface GiftProduct {
    id: number;
    code: string;
    name: string;
    premiumStock: number;
    normalStock: number;
    price?: number;
}

export interface RecordMetaFields {
    invoiceNo?: string;
    chassisNo?: string;
    vehicleColor?: string;
    vehicleBrand?: string;
    giftLabel?: string;
}

export interface SaleRecord extends RecordMetaFields {
    id: string;
    code: string;
    item: string;
    qty: number;
    status: 'จ่ายแล้ว' | 'รอจ่าย';
    source: string;
    createdAt: string;
}

export interface PendingGiftRecord extends RecordMetaFields {
    id: string;
    productId: number;
    pendingSaleId: string;
    ref: string;
    code: string;
    customer: string;
    item: string;
    qty: number;
    priority: 'สูง' | 'กลาง' | 'ต่ำ';
    status: 'รอของเข้า' | 'พร้อมตัดสต๊อก' | 'ส่งมอบแล้ว';
    due: string;
    alertReason?: string;
    expectedStockDate?: string;
    alertAt?: string;
}

export interface ArrangedRecord extends RecordMetaFields {
    id: string;
    productId: number;
    code: string;
    item: string;
    qty: number;
    arrangedBy: string;
    note?: string;
    createdAt: string;
}

export interface TransferRecord extends RecordMetaFields {
    id: string;
    transferNo: string;
    documentRef: string;
    productId: number;
    code: string;
    item: string;
    qty: number;
    stockType: 'premium' | 'normal';
    fromBranch: string;
    fromWarehouse: string;
    toBranch: string;
    toWarehouse: string;
    requestBy: string;
    approvedBy?: string;
    carrier?: string;
    expectedReceiveDate?: string;
    status: 'รอโอน' | 'ระหว่างทาง' | 'รับโอนแล้ว' | 'ยกเลิก';
    note?: string;
    receiveBy?: string;
    receiveNote?: string;
    createdAt: string;
    shippedAt?: string;
    receivedAt?: string;
}

export interface GiftChangeRecord extends RecordMetaFields {
    id: string;
    fromProductId: number;
    toProductId: number;
    fromCode: string;
    fromItem: string;
    toCode: string;
    toItem: string;
    qty: number;
    changedBy: string;
    reason?: string;
    createdAt: string;
}

export interface SupplierReturnRecord extends RecordMetaFields {
    id: string;
    productId: number;
    code: string;
    item: string;
    qty: number;
    stockType: 'premium' | 'normal';
    supplier: string;
    reason: string;
    status: 'ส่งคืนแล้ว';
    createdAt: string;
}

export interface StockReceiveRecord extends RecordMetaFields {
    id: string;
    productId: number;
    code: string;
    item: string;
    qty: number;
    stockType: 'premium' | 'normal';
    receiveType: 'manual' | 'invoice' | 'import';
    supplier?: string;
    createdAt: string;
}

export interface StockAdjustmentRecord extends RecordMetaFields {
    id: string;
    productId: number;
    code: string;
    item: string;
    amount: number;
    mode: 'increase' | 'decrease';
    stockType: 'premium' | 'normal';
    reason?: string;
    createdAt: string;
}
