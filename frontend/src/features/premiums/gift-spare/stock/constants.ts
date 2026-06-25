/**
 * ไฟล์ "ค่าคงที่และประเภทข้อมูล" (Constants & Types)
 * ทำหน้าที่เก็บข้อมูลที่ใช้งานร่วมกันในระบบจัดการสต๊อก ได้แก่:
 * 1. Types/Interfaces (เช่น GiftStockItem, GiftCategory)
 * 2. ค่าคงที่สำหรับการตั้งค่า UI (STATUS_CONFIG)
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
    normal:       { label: 'ปกติ',      bg: 'bg-primary-50', text: 'text-primary-600', border: 'border-primary-200', dot: 'bg-primary-400' },
    discontinued: { label: 'เลิกผลิต', bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', dot: 'bg-red-400' },
};

export const INITIAL_ITEMS: GiftStockItem[] = [];
