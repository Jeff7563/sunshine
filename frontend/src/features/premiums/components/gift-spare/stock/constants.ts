/**
 * ไฟล์ "ค่าคงที่และประเภทข้อมูล" (Constants & Types)
 * ทำหน้าที่เก็บข้อมูลที่ใช้งานร่วมกันในระบบจัดการสต๊อก ได้แก่:
 * 1. Types/Interfaces (เช่น GiftStockItem, GiftCategory)
 * 2. ค่าคงที่สำหรับการตั้งค่า UI (STATUS_CONFIG)
 * 3. ข้อมูลจำลองตั้งต้น (INITIAL_ITEMS) สำหรับการแสดงผลและทดสอบ
 */
export type GiftCategory = 'ของแถม' | 'อะไหล่';

export interface GiftStockItem {
    id: number;
    code: string;
    name: string;
    category: GiftCategory;
    stock: number;
    pendingQty: number;
    reservedQty: number;
    unitPrice: number;
    sellPrice: number;
    port: string;
    contractNo: string;
    isDiscontinued: boolean;
    recommendation: 'should_order' | 'normal' | 'discontinued';
    depreciationRate: number;
    lastMovementDate: string;
}

export const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string; dot: string }> = {
    should_order: { label: 'เติมสต๊อก', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', dot: 'bg-amber-400' },
    normal:       { label: 'ปกติ',      bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', dot: 'bg-emerald-400' },
    discontinued: { label: 'เลิกผลิต', bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', dot: 'bg-red-400' },
};

export const INITIAL_ITEMS: GiftStockItem[] = [
    { id: 1, code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', category: 'ของแถม', stock: 4, pendingQty: 8, reservedQty: 3, unitPrice: 950, sellPrice: 1200, port: 'PORT-A', contractNo: 'CN-2604-1001', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 10, lastMovementDate: '2024-04-28' },
    { id: 2, code: 'GF-0002', name: 'เสื้อกันฝน', category: 'ของแถม', stock: 30, pendingQty: 2, reservedQty: 0, unitPrice: 180, sellPrice: 250, port: 'PORT-A', contractNo: 'CN-2604-1002', isDiscontinued: false, recommendation: 'normal', depreciationRate: 5, lastMovementDate: '2024-04-25' },
    { id: 3, code: 'SP-1201', name: 'ผ้าเบรกหน้า', category: 'อะไหล่', stock: 10, pendingQty: 5, reservedQty: 4, unitPrice: 420, sellPrice: 580, port: 'PORT-B', contractNo: 'CN-2604-1003', isDiscontinued: true, recommendation: 'discontinued', depreciationRate: 20, lastMovementDate: '2023-12-15' },
    { id: 4, code: 'SP-2340', name: 'แบตเตอรี่ 5A', category: 'อะไหล่', stock: 0, pendingQty: 7, reservedQty: 1, unitPrice: 1250, sellPrice: 1590, port: 'PORT-C', contractNo: 'CN-2604-1004', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 15, lastMovementDate: '2024-04-10' },
    { id: 5, code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, pendingQty: 0, reservedQty: 0, unitPrice: 2450, sellPrice: 3100, port: 'PORT-D', contractNo: 'CN-2604-1005', isDiscontinued: false, recommendation: 'normal', depreciationRate: 50, lastMovementDate: '2023-05-20' },
];
