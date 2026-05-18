/**
 * ข้อมูลจำลองสำหรับหน้าปรับปรุงราคาขายสินค้า
 */

export interface PriceUpdateRecord {
    id: number;
    docNo: string;
    date: string;
    staff: string;
    count: number;
    status: 'U' | 'W'; // U: Updated, W: Waiting
}

export interface PriceLevelData {
    level1: number;
    level2: number;
    level3: number;
}

export interface PriceUpdateItem {
    id: number;
    code: string;
    name: string;
    newPrice: PriceLevelData;
    oldPrice: PriceLevelData;
}

export const MOCK_HISTORY: PriceUpdateRecord[] = [
    { id: 1, docNo: 'PRC-26040001', date: '25/04/2026', staff: 'สมพร ใจดี', count: 12, status: 'U' },
    { id: 2, docNo: 'PRC-26040002', date: '24/04/2026', staff: 'สมพร ใจดี', count: 5, status: 'W' },
    { id: 3, docNo: 'PRC-26040003', date: '23/04/2026', staff: 'สมชาย รักดี', count: 8, status: 'U' },
];

export const MOCK_UPDATE_ITEMS: PriceUpdateItem[] = [
    { 
        id: 1, 
        code: 'GIFT-001', 
        name: 'หมวกกันน็อคเต็มใบ Premium', 
        newPrice: { level1: 1250, level2: 1100, level3: 1000 },
        oldPrice: { level1: 1100, level2: 1000, level3: 900 }
    }
];
