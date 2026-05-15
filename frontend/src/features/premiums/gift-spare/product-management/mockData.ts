/**
 * ข้อมูลจำลองสำหรับหน้าจัดการข้อมูลสินค้า
 */

export interface Product {
    id: number;
    name: string;
    sku: string;
    category: string;
    description: string;
    stock: number;
    retailPrice: number;
    specialPrice: number;
    couponDiscount: number;
    isFlashSale: boolean;
    bundlePromotion: string;
    color: string;
    size: string;
    orderStatus: 'pending' | 'processing' | 'shipped' | 'none';
}

export const MOCK_PRODUCTS: Product[] = [
    { 
        id: 1, 
        name: 'หมวกกันน็อกเต็มใบ (Premium)', 
        sku: 'HEL-99-BL', 
        category: 'ของแถม', 
        description: 'วัสดุแข็งแรงพิเศษ มาตรฐาน DOT', 
        stock: 120, 
        retailPrice: 1200, 
        specialPrice: 950, 
        couponDiscount: 50, 
        isFlashSale: true, 
        bundlePromotion: 'ซื้อคู่ถุงมือลด 10%', 
        color: 'Black', 
        size: 'XL', 
        orderStatus: 'processing' 
    },
    { 
        id: 2, 
        name: 'น้ำมันเครื่องกึ่งสังเคราะห์ 0.8L', 
        sku: 'OIL-4T-08', 
        category: 'อะไหล่', 
        description: 'สำหรับรถเกียร์อัตโนมัติ', 
        stock: 500, 
        retailPrice: 220, 
        specialPrice: 180, 
        couponDiscount: 0, 
        isFlashSale: false, 
        bundlePromotion: '-', 
        color: 'None', 
        size: '0.8L', 
        orderStatus: 'none' 
    },
];
