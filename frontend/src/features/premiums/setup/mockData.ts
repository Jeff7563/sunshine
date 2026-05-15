/**
 * ข้อมูลจำลองและ Interface สำหรับหน้า Setup แฟ้มสินค้าหลัก
 */

export interface ProductMaster {
    id: string;
    nameTh: string;
    nameEn: string;
    group: string | number;
    brand: string | number;
    model: string;
    unitTh: string;
    unitEn: string;
    substituteId: string;
    buyPrice: number;
    urgentBuyPrice: number;
    oldPartNo: string;
    sellPrice1: number;
    sellPrice2: number;
    sellPrice3: number;
    sellPrice4: number;
    minStock: number;
    maxStock: number;
    supplier: string;
    manufacturer: string;
    maxDiscount: number;
    isConsumable: boolean;
    isNetPrice: boolean;
    isDiscontinued: boolean;
    updatedUser?: string;
}

export const MOCK_PRODUCTS: ProductMaster[] = [
    { 
        id: '010501200044', 
        nameTh: 'สายไมล์', 
        nameEn: 'Speedometer Cable', 
        group: 'PZ', 
        brand: 'H', 
        model: 'WAVE 110i', 
        unitTh: 'เส้น', 
        unitEn: 'PCS',
        substituteId: '',
        buyPrice: 44, 
        urgentBuyPrice: 50,
        oldPartNo: '',
        sellPrice1: 85, 
        sellPrice2: 80,
        sellPrice3: 75,
        sellPrice4: 70,
        minStock: 10, 
        maxStock: 50, 
        supplier: 'V001', 
        manufacturer: 'HONDA',
        maxDiscount: 10,
        isConsumable: false, 
        isNetPrice: true, 
        isDiscontinued: false,
        updatedUser: 'BA131' 
    },
];

export const INITIAL_FORM_STATE: ProductMaster = {
    id: '',
    nameTh: '',
    nameEn: '',
    group: '',
    brand: '',
    model: '',
    unitTh: '',
    unitEn: '',
    substituteId: '',
    buyPrice: 0,
    urgentBuyPrice: 0,
    oldPartNo: '',
    sellPrice1: 0,
    sellPrice2: 0,
    sellPrice3: 0,
    sellPrice4: 0,
    minStock: 0,
    maxStock: 0,
    supplier: '',
    manufacturer: '',
    maxDiscount: 0,
    isConsumable: false,
    isNetPrice: true,
    isDiscontinued: false
};
