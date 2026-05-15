/**
 * ข้อมูลจำลองและ Interface สำหรับหน้า Setup แฟ้มสินค้าเฉพาะสาขา
 */

export interface BranchProduct {
    branchId: string | number;
    branchName: string;
    itemId: string;
    grade: string;
    nameTh: string;
    nameEn: string;
    group: string;
    brand: string;
    model: string;
    unitTh: string;
    unitEn: string;
    substituteId: string;
    shelf1: string;
    shelf2: string;
    avgCost: number;
    buyPrice: number;
    urgentBuyPrice: number;
    sellPrice1: number;
    sellPrice2: number;
    sellPrice3: number;
    sellPrice4: number;
    minStock: number;
    maxStock: number;
    supplier: string;
    manufacturer: string;
    maxDiscount: number;
    status?: string;
}

export const MOCK_BRANCH_PRODUCTS: BranchProduct[] = [
    { 
        branchId: '01', 
        branchName: 'สำนักงานใหญ่', 
        itemId: '010501200044', 
        grade: 'A',
        nameTh: 'สายไมล์', 
        nameEn: 'Speedometer Cable',
        group: 'PZ', 
        brand: 'H', 
        model: 'WAVE 110i',
        unitTh: 'เส้น',
        unitEn: 'PCS',
        substituteId: '',
        shelf1: 'A-01-02',
        shelf2: '',
        avgCost: 42.50, 
        buyPrice: 44, 
        urgentBuyPrice: 50,
        sellPrice1: 85,
        sellPrice2: 80,
        sellPrice3: 75,
        sellPrice4: 70,
        minStock: 10,
        maxStock: 100,
        supplier: 'V001',
        manufacturer: 'HONDA',
        maxDiscount: 10,
        status: 'Active' 
    },
];

export const INITIAL_BRANCH_FORM_STATE: BranchProduct = {
    branchId: '01',
    branchName: 'สำนักงานใหญ่',
    itemId: '',
    grade: '',
    nameTh: '',
    nameEn: '',
    group: '',
    brand: '',
    model: '',
    unitTh: '',
    unitEn: '',
    substituteId: '',
    shelf1: '',
    shelf2: '',
    avgCost: 0,
    buyPrice: 0,
    urgentBuyPrice: 0,
    sellPrice1: 0,
    sellPrice2: 0,
    sellPrice3: 0,
    sellPrice4: 0,
    minStock: 0,
    maxStock: 0,
    supplier: '',
    manufacturer: '',
    maxDiscount: 0
};
