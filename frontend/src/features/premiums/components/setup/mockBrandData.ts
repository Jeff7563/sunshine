/**
 * ข้อมูลจำลองและ Interface สำหรับหน้า Setup ยี่ห้อสินค้า
 */

export interface Brand {
    id: string;
    name: string;
    updatedDate?: string;
    updatedUser?: string;
}

export const MOCK_BRANDS: Brand[] = [
    { id: 'H', name: 'HONDA', updatedDate: '15 เม.ย. 2026', updatedUser: 'BA131' },
    { id: 'Y', name: 'YAMAHA', updatedDate: '10 เม.ย. 2026', updatedUser: 'BA131' },
    { id: 'S', name: 'SUZUKI', updatedDate: '05 เม.ย. 2026', updatedUser: 'SP137' },
];

export const INITIAL_BRAND_FORM_STATE: Brand = {
    id: '',
    name: ''
};
