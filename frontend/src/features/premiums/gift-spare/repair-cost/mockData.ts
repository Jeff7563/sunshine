/**
 * ข้อมูลจำลองสำหรับหน้าบันทึกต้นทุนค่าซ่อม (Mock Data for Repair Cost)
 */

export const MOCK_REPAIR_RECORDS = [
    { 
        id: 1, 
        docNo: 'RPC-2605001', 
        date: '2026-05-10', 
        branch: '01 - สำนักงานใหญ่', 
        product: 'H1100-K2J-T10 - บังโคลนหน้า', 
        repairType: 'เปลี่ยนอะไหล่', 
        cost: 450.00, 
        status: 'เรียบร้อย',
        employee: 'SP137 - สมพร ใจดี'
    },
    { 
        id: 2, 
        docNo: 'RPC-2605002', 
        date: '2026-05-12', 
        branch: '02 - สาขารัชดา', 
        product: 'GIFT-001 - หมวกกันน็อค Sunshine', 
        repairType: 'ซ่อมแซมสี', 
        cost: 200.00, 
        status: 'รอดำเนินการ',
        employee: 'SP138 - สมชาย รักดี'
    },
    { 
        id: 3, 
        docNo: 'RPC-2605003', 
        date: '2026-05-15', 
        branch: '01 - สำนักงานใหญ่', 
        product: 'VEH-PCX160 - Honda PCX 160', 
        repairType: 'ปรับปรุงสภาพ (Refurbish)', 
        cost: 2500.00, 
        status: 'เรียบร้อย',
        employee: 'SP137 - สมพร ใจดี'
    },
];

export const MOCK_REPAIR_TYPES = [
    'เปลี่ยนอะไหล่',
    'ซ่อมแซมสี',
    'ทำความสะอาด / ขัดเงา',
    'ปรับปรุงสภาพ (Refurbish)',
    'ตรวจสอบสภาพ (Inspection)'
];
