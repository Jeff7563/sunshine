/**
 * ข้อมูลจำลองและ Interface สำหรับหน้า Promotion Hub
 */

export type PromotionType = 'discount' | 'buy-gift' | 'buy2get1';

export interface PromotionConfig {
    id: number;
    name: string;
    type: PromotionType;
    discountPercent: number;
    minPurchase: number;
    startDate: string;
    endDate: string;
    products: string[];
    branch: string;
    customerGroup: string;
}

export interface PromotionSaleRecord {
    id: number;
    promotionId: number;
    saleDocNo: string;
    saleAmount: number;
    giftQty: number;
    saleDate: string;
}

export interface InquiryProduct {
    code: string;
    name: string;
    category: string;
    stock: number;
    unitPrice: number;
}

export const MOCK_PROMOTIONS: PromotionConfig[] = [
    { 
        id: 1, 
        name: 'Summer Sale 2024', 
        type: 'discount', 
        discountPercent: 15, 
        minPurchase: 1000, 
        startDate: '2024-04-01', 
        endDate: '2024-05-31', 
        products: ['PRD-1001', 'PRD-1002'], 
        branch: 'ทุกสาขา', 
        customerGroup: 'ทุกกลุ่ม' 
    },
    { 
        id: 2, 
        name: 'VIP Reward Extra', 
        type: 'buy-gift', 
        discountPercent: 0, 
        minPurchase: 5000, 
        startDate: '2024-01-01', 
        endDate: '2024-12-31', 
        products: ['PRD-2001'], 
        branch: 'สาขากรุงเทพ', 
        customerGroup: 'VIP' 
    },
];

export const MOCK_SALE_RECORDS: PromotionSaleRecord[] = [
    { id: 1, promotionId: 1, saleDocNo: 'INV202404001', saleAmount: 1250, giftQty: 0, saleDate: '2024-04-20' },
    { id: 2, promotionId: 2, saleDocNo: 'INV202404042', saleAmount: 8900, giftQty: 1, saleDate: '2024-04-25' },
];

export const MOCK_INQUIRY_PRODUCTS: InquiryProduct[] = [
    { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ (RED)', category: 'ของแถม', stock: 4, unitPrice: 950 },
    { code: 'GF-0002', name: 'เสื้อกันฝน (BLUE)', category: 'ของแถม', stock: 30, unitPrice: 180 },
    { code: 'SP-1201', name: 'ผ้าเบรกหน้า HONDA', category: 'อะไหล่', stock: 10, unitPrice: 420 },
    { code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, unitPrice: 2450 },
];

export const PRODUCT_OPTIONS = ['PRD-1001', 'PRD-1002', 'PRD-1003', 'PRD-2001'];

export const INITIAL_PROMOTION_FORM = {
    name: '',
    type: 'discount' as PromotionType,
    discountPercent: 0,
    minPurchase: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    products: [] as string[],
    branch: 'ทุกสาขา',
    customerGroup: 'ทุกกลุ่ม',
};
