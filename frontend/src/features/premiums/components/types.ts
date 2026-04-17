import type { ComponentType } from 'react';

export type StockMenuKey =
    | 'sell-gifts'
    | 'pending-allocation'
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

export interface SaleRecord {
    id: string;
    code: string;
    item: string;
    qty: number;
    status: 'จ่ายแล้ว' | 'รอจ่าย';
    source: string;
    createdAt: string;
}

export interface PendingGiftRecord {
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
