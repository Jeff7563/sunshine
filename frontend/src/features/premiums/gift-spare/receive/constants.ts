/**
 * ข้อมูลคงที่และ Mock Data (Constants & Mocks)
 * รวบรวมข้อมูลจำลองและค่าเริ่มต้นสำหรับใช้ในระบบรับสินค้าพรีเมียม
 */
import { 
    MOCK_SUPPLIERS, 
    MOCK_WAREHOUSES, 
    MOCK_BRANCHES, 
    MOCK_EMPLOYEES, 
    MOCK_PO_NUMBERS 
} from '@/features/premiums/mockData';

export { 
    MOCK_SUPPLIERS, 
    MOCK_WAREHOUSES, 
    MOCK_BRANCHES, 
    MOCK_EMPLOYEES, 
    MOCK_PO_NUMBERS 
};

export const MOCK_PRODUCTS = [
    { code: '61100-K2J-TH0ZB', name: 'บังโคลนหน้า (Front Fender)', unit: 'ชิ้น' },
    { code: '64330-K58-TC0ZD', name: 'ฝาครอบตัวล่าง (Lower Cover)', unit: 'ชิ้น' },
    { code: '81131-K0G-900ZC', name: 'ฝาครอบถังน้ำมัน (Fuel Tank Cover)', unit: 'ชิ้น' },
    { code: '53205-K2J-T10ZE', name: 'ฝาครอบแฮนด์ตัวบน (Upper Handle Cover)', unit: 'ชิ้น' },
    { code: 'GIFT-001', name: 'หมวกกันน็อค Sunshine V.1', unit: 'ใบ' },
    { code: 'GIFT-002', name: 'เสื้อแจ็คเก็ต Sunshine Racing', unit: 'ตัว' },
];

export const INITIAL_FORM = {
    branch: 'RT',
    poNo: '',
    employee: 'SP137',
    deliveryNote: '',
    invoiceNo: '',
    credit: 0,
    discountPercent: 0,
    receiveDate: new Date().toISOString().split('T')[0],
    supplierCode: '',
    supplierName: '',
    refDoc: '',
    deliveryDate: '',
    invoiceDate: '',
    invoiceReceivedDate: '',
    dueDate: '',
    vatRate: 7.00,
    receiveNo: '',
    paymentType: 'credit', 
    vatType: 'exclude', 
    discountItemBaht: false,
    warehouseCode: 'RT',
    warehouseName: 'คลังหน้าร้าน (Main)',
    remark: ''
};
