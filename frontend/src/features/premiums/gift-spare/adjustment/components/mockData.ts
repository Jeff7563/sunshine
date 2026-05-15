/**
 * ข้อมูลจำลอง (Mockup Data) สำหรับหน้าปรับปรุงยอดสินค้า
 */

export const MOCK_ADJUSTMENT_RECORDS = [
    { 
        id: 1, 
        docNo: 'AJ-24040001', 
        date: '24 เม.ย. 2569', 
        staff: 'สมพร ใจดี', 
        reason: 'สินค้าตัวอย่างเสื่อมสภาพ', 
        totalValue: 542.03, 
        status: 'สำเร็จ',
        branch: '01 (สำนักงานใหญ่)',
        employee: 'C0151 (สาวิตรี มาลจบ)',
        items: [
            { id: 1, code: '941081681400', name: 'ยางนอก (80/90-16)', qty: 1.0, unit: 'PCS', cost: 542.03, total: 542.03 }
        ]
    },
    { 
        id: 2, 
        docNo: 'AJ-24040002', 
        date: '23 เม.ย. 2569', 
        staff: 'สมชาย รักดี', 
        reason: 'ปรับยอดตามการตรวจนับจริง', 
        totalValue: 1250.00, 
        status: 'สำเร็จ',
        branch: '01 (สำนักงานใหญ่)',
        employee: 'C0151 (สาวิตรี มาลจบ)',
        items: []
    },
];

export const MOCK_ADJUSTMENT_ITEMS = [
    { id: 1, code: '941081681400', name: 'ยางนอก (80/90-16)', qty: 1.0, unit: 'PCS', cost: 542.03, total: 542.03 }
];
