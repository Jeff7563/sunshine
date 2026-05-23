/**
 * ข้อมูลจำลองสำหรับหน้าบันทึกการขายสินค้า / บริการ
 */

export interface SaleItem {
    id: string;
    code: string;
    name: string;
    category: string;
    qty: number;
    price: number;
    cost: number;
    total: number;
}

export interface Product {
    code: string;
    name: string;
    category: string;
    compatibility: string;
    stock: number;
    price: number;
    cost: number;
    location: string;
    vendor: string;
    receiveDate: string;
}

export interface Customer {
    id: string;
    name: string;
    tel: string;
    bikeModel: string;
    lastPurchase: string;
    premiums: string[];
}

export interface InquiryRecord {
    id: number;
    docNo: string;
    date: string;
    customer: string;
    total: number;
    status: string;
}

export const MOCK_INQUIRY_RECORDS: InquiryRecord[] = [
    { id: 1, docNo: 'INV-260400042', date: '2024-04-11', customer: 'พระเจ้า จอร์จ', total: 1250, status: 'ชำระแล้ว' },
    { id: 2, docNo: 'INV-260400041', date: '2024-04-10', customer: 'พระนเรศวร', total: 850, status: 'ชำระแล้ว' },
    { id: 3, docNo: 'INV-260400040', date: '2024-04-09', customer: 'พระเครื่อง อัดกรอบ', total: 2400, status: 'รอดำเนินการ' },
];

export const MOCK_CUSTOMERS: Customer[] = [
    { 
        id: 'CUST-001', 
        name: 'พระเจ้า จอร์จ', 
        tel: '081-234-5678', 
        bikeModel: 'Honda Wave 125i (2024)',
        lastPurchase: '2024-04-10',
        premiums: ['หมวกกันน็อก Index', 'เสื้อแจ็คเก็ต Sunshine']
    },
    { 
        id: 'CUST-002', 
        name: 'พระนเรศวร', 
        tel: '089-876-5432', 
        bikeModel: 'Yamaha Grand Filano',
        lastPurchase: '2024-03-25',
        premiums: ['พวงกุญแจหนัง']
    },
    { 
        id: 'CUST-003', 
        name: 'พระเครื่อง อัดกรอบ', 
        tel: '085-555-1212', 
        bikeModel: 'Honda PCX 160',
        lastPurchase: '2024-04-15',
        premiums: ['ถุงมือขี่รถ', 'น้ำมันเครื่อง 1L']
    },
];

export const MOCK_PRODUCTS: Product[] = [
    { code: 'SP-DID-428', name: 'โซ่ DID 428H (132 ข้อ)', category: 'ชุดส่งกำลัง', compatibility: 'Wave, Dream, MSX', stock: 25, price: 650, cost: 480, location: 'A1-04', vendor: 'บจก. ดีไอดี ไทย', receiveDate: '2024-04-10' },
    { code: 'SP-BRK-W125', name: 'ผ้าเบรกหน้า (แท้ศูนย์)', category: 'ระบบเบรก', compatibility: 'Wave 125, MSX, PCX', stock: 4, price: 220, cost: 145, location: 'B2-11', vendor: 'AP Honda', receiveDate: '2024-04-15' },
    { code: 'GF-HELM-01', name: 'หมวกกันน็อก Index (สีดำ)', category: 'ของแถม', compatibility: 'ทุกรุ่น', stock: 12, price: 850, cost: 450, location: 'G1-01', vendor: 'Index Thailand', receiveDate: '2024-04-20' },
    { code: 'GF-JACK-02', name: 'เสื้อแจ็คเก็ต Sunshine (L)', category: 'ของแถม', compatibility: 'ทุกรุ่น', stock: 50, price: 450, cost: 220, location: 'G2-05', vendor: 'Sunshine Factory', receiveDate: '2024-04-22' },
    { code: 'SP-OIL-1L', name: 'น้ำมันเครื่อง 4T (1 ลิตร)', category: 'ของเหลว', compatibility: 'รถมอเตอร์ไซค์ 4 จังหวะ', stock: 100, price: 160, cost: 110, location: 'S1-01', vendor: 'Castrol Thailand', receiveDate: '2024-04-25' },
    { code: 'GF-POT-2Y', name: 'กาน้ำร้อน (1 ลิตร)', category: 'ของแถม', compatibility: 'คาซาวากิ', stock: 800, price: 160, cost: 85, location: 'G3-02', vendor: 'Castrol Thailand', receiveDate: '2024-04-27' },
];

import { 
    MOCK_BRANCHES, 
    MOCK_EMPLOYEES, 
    MOCK_PO_NUMBERS 
} from '@/features/premiums/mockData';

export { 
    MOCK_BRANCHES, 
    MOCK_EMPLOYEES, 
    MOCK_PO_NUMBERS 
};
