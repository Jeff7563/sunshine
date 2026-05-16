/**
 * ข้อมูลคงที่และ Mock Data (Constants & Mocks)
 * รวบรวมข้อมูลจำลองและค่าเริ่มต้นสำหรับใช้ในระบบรับสินค้าพรีเมียม
 */
import { 
    MOCK_SUPPLIERS, 
    MOCK_WAREHOUSES, 
    MOCK_BRANCHES, 
    MOCK_EMPLOYEES, 
    MOCK_PO_NUMBERS,
    MOCK_PRODUCTS
} from '@/features/premiums/mockData';

export { 
    MOCK_SUPPLIERS, 
    MOCK_WAREHOUSES, 
    MOCK_BRANCHES, 
    MOCK_EMPLOYEES, 
    MOCK_PO_NUMBERS,
    MOCK_PRODUCTS
};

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
