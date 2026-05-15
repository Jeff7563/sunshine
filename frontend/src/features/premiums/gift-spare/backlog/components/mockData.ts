/**
 * ข้อมูลจำลอง (Mockup Data) สำหรับหน้าจ่ายค้างของแถม
 */

export const MOCK_BACKLOG_RECORDS = [
    { id: 1, docNo: 'BL-26040001', date: '22/04/2026', customer: 'สมชาย ใจดี', chassis: 'TH-1234567890', itemsCount: 2, status: 'จ่ายแล้ว' },
    { id: 2, docNo: 'BL-26040002', date: '22/04/2026', customer: 'สมหญิง รักดี', chassis: 'TH-0987654321', itemsCount: 3, status: 'จ่ายแล้ว' },
    { id: 3, docNo: 'BL-26040003', date: '22/04/2026', customer: 'วิชัย กล้าหาญ', chassis: 'TH-1122334455', itemsCount: 2, status: 'จ่ายแล้ว' },
];

export const MOCK_INQUIRY_RECORDS = [
    { id: 1, docNo: 'BL-26040001', date: '2024-04-22', customer: 'สมชาย ใจดี', chassis: 'TH-1234567890', total: 0 },
    { id: 2, docNo: 'BL-26040002', date: '2024-04-22', customer: 'สมหญิง รักดี', chassis: 'TH-0987654321', total: 0 },
];

export const MOCK_EMPLOYEES = [
    'SP137 - สมพร ใจดี', 
    'SP138 - มานะ มั่นคง', 
    'SP139 - วิไล สวยงาม'
];

export const MOCK_BACKLOG_ITEMS = [
    { id: 1, code: 'ACC-001', name: 'พรมปูพื้นรถยนต์ (Premium Mat)', isGift: 'Y', qty: 1.0, price: 550.00 }
];
