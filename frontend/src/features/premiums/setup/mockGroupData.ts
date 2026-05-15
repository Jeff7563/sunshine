/**
 * ข้อมูลจำลองและ Interface สำหรับหน้า Setup กลุ่มสินค้า
 */

export interface ProductGroup {
    id: string;
    name: string;
    accountId: string;
    limitDiscount: number;
    orderDiscount: number;
    updatedUser?: string;
    updatedAt?: string;
}

export const MOCK_GROUPS: ProductGroup[] = [
    { 
        id: 'GP', 
        name: 'วัสดุสิ้นเปลืองเกี่ยวกับคอมพิวเตอร์', 
        accountId: '535402', 
        limitDiscount: 0, 
        orderDiscount: 0, 
        updatedUser: 'BA131',
        updatedAt: '2026-04-15T15:57:00Z'
    },
    { 
        id: 'OL', 
        name: 'กลุ่มน้ำมัน', 
        accountId: '535403', 
        limitDiscount: 10, 
        orderDiscount: 5, 
        updatedUser: 'BA131',
        updatedAt: '2026-04-15T15:58:00Z'
    },
];

export const INITIAL_GROUP_FORM_STATE: ProductGroup = {
    id: '',
    name: '',
    accountId: '',
    limitDiscount: 0,
    orderDiscount: 0
};
