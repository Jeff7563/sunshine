/**
 * ข้อมูลจำลองสำหรับหน้าส่งคืนผู้จำหน่าย (Mock Data for Return to Vendor)
 */

export const MOCK_INQUIRY_RECORDS = [
    { id: 1, docNo: '01R2-150300002', date: '2024-04-15', vendor: 'บริษัท ไทยฮอนด้า จำกัด', total: 12500, status: 'เรียบร้อย', branch: '01', employee: 'SP137 - สมพร ใจดี', supplier: 'V001 - บริษัท ไทยฮอนด้า จำกัด' },
    { id: 2, docNo: '01R2-150300001', date: '2024-04-10', vendor: 'หจก. เอส.พี. อะไหล่ยนต์', total: 8400, status: 'เรียบร้อย', branch: '02', employee: 'SP138 - สมชาย รักดี', supplier: 'V002 - หจก. เอส.พี. อะไหล่ยนต์' },
];

export const MOCK_RETURN_ITEMS = [
    { id: 1, code: 'H1100-K2J-T10', name: 'น้ำมันเครื่องฮอนด้า 0.8L', qty: 10, unit: 'ขวด', price: 120.00, discount: 0, total: 1200.00 },
    { id: 2, code: 'H2211-M99-P00', name: 'ไส้กรองอากาศ WAVE 110i', qty: 5, unit: 'ชิ้น', price: 85.00, discount: 5.00, total: 420.00 },
    { id: 3, code: 'H3301-GEY-001', name: 'โซ่ราวลิ้น 90L', qty: 2, unit: 'เส้น', price: 150.00, discount: 0, total: 300.00 },
];

export const MOCK_BRANCH_EMPLOYEES = [
    '01 - สำนักงานใหญ่', 
    '02 - สาขาบางแค', 
    '03 - สาขารังสิต', 
    'SP137 - สมพร ใจดี', 
    'SP138 - สมชาย รักดี'
];

export const MOCK_VENDORS = [
    { id: 'V001', name: 'บริษัท ไทยฮอนด้า จำกัด', tel: '02-123-4567' },
    { id: 'V002', name: 'หจก. เอส.พี. อะไหล่ยนต์', tel: '02-987-6543' },
    { id: 'V003', name: 'บริษัท อะไหล่ดีดี จำกัด', tel: '081-111-2222' }
];
