/**
 * ข้อมูลจำลองสำหรับหน้าบันทึกตัดค่าเสื่อมสินค้า
 */

export interface DepreciationRecord {
    id: number;
    docNo: string;
    date: string;
    staff: string;
    branch: string;
    totalValue: number;
    itemsCount: number;
    status: string;
}

export interface DepreciationProduct {
    code: string;
    name: string;
    category: string;
    stock: number;
    unitPrice: number;
    lastMove: string;
}

export const MOCK_RECORDS: DepreciationRecord[] = [
    { id: 1, docNo: 'DP-26040001', date: '28/04/2026', staff: 'SP137', branch: 'RT', totalValue: 4520.00, itemsCount: 3, status: 'สำเร็จ' },
    { id: 2, docNo: 'DP-26040002', date: '27/04/2026', staff: 'SP130', branch: 'WH1', totalValue: 1250.00, itemsCount: 1, status: 'สำเร็จ' },
];

export const MOCK_PRODUCTS: DepreciationProduct[] = [
    { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ (RED)', category: 'ของแถม', stock: 4, unitPrice: 950, lastMove: '28/04/2026' },
    { code: 'GF-0002', name: 'เสื้อกันฝน (BLUE)', category: 'ของแถม', stock: 30, unitPrice: 180, lastMove: '25/04/2026' },
    { code: 'SP-1201', name: 'ผ้าเบรกหน้า HONDA', category: 'อะไหล่', stock: 10, unitPrice: 420, lastMove: '15/12/2023' },
    { code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, unitPrice: 2450, lastMove: '20/05/2023' },
    { code: 'GF-5555', name: 'พวงกุญแจ Sunshine', category: 'ของแถม', stock: 100, unitPrice: 25, lastMove: '29/04/2026' },
    { code: 'SP-7777', name: 'น้ำมันเครื่องกึ่งสังเคราะห์', category: 'อะไหล่', stock: 50, unitPrice: 150, lastMove: '29/04/2026' },
];
