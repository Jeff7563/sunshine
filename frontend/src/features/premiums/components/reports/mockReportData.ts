/**
 * ข้อมูลจำลองและ Interface สำหรับหน้าแม่แบบรายงาน (Report Template)
 */

export interface AuditRecord {
    id: number;
    date: string;
    operator: string;
    action: 'add' | 'edit' | 'delete' | 'transfer' | 'sale';
    target: string;      // รหัสสินค้า หรือ เป้าหมายของรายการ
    details: string;     // รายละเอียดเพิ่มเติม
    location: string;    // คลังสินค้า หรือ สาขา
    amount?: number;     // จำนวน (ถ้ามี)
    lastActive?: string; // วันที่เคลื่อนไหวล่าสุด (สำหรับ Non-moving report)
    daysIdle?: number;   // จำนวนวันที่ไม่มีการเคลื่อนไหว
}

export const MOCK_STOCK_BALANCE: AuditRecord[] = [
    { id: 301, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00001', details: 'แบตเตอรี่สำรองไฟ', location: '01', amount: 13, daysIdle: 0 },
    { id: 302, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00002', details: 'สายแลน', location: '01', amount: 2, daysIdle: 0 },
    { id: 303, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00003', details: 'หัวแลน', location: '01', amount: 0, daysIdle: 0 },
    { id: 304, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00003/A', details: 'ตัวต่อหัวแลน', location: '01', amount: 0, daysIdle: 0 },
    { id: 305, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00004', details: 'หมึกสีดำ EPSON T664', location: '01', amount: 3, daysIdle: 0 },
];

export const MOCK_NON_MOVING: AuditRecord[] = [
    { id: 101, date: '-', operator: '-', action: 'edit', target: 'GF-0010', details: 'หมวกกันน็อก (เก่า)', location: 'คลังของแถม', lastActive: '2024-02-15', daysIdle: 69 },
    { id: 102, date: '-', operator: '-', action: 'edit', target: 'SP-3301', details: 'หัวเทียนรุ่นเก่า', location: 'คลังอะไหล่', lastActive: '2024-03-01', daysIdle: 54 },
    { id: 103, date: '-', operator: '-', action: 'edit', target: 'GF-2204', details: 'เสื้อแจ็คเก็ตลายพราง', location: 'คลังหลัก', lastActive: '2024-03-10', daysIdle: 45 },
    { id: 104, date: '-', operator: '-', action: 'edit', target: 'SP-1102', details: 'ไส้กรองอากาศ (แท้)', location: 'คลังอะไหล่', lastActive: '2024-03-20', daysIdle: 35 },
    { id: 105, date: '-', operator: '-', action: 'edit', target: 'GF-9901', details: 'พวงกุญแจที่ระลึก', location: 'คลังหน้าร้าน', lastActive: '2024-04-10', daysIdle: 14 },
];

export const MOCK_SALES_AUDIT: AuditRecord[] = [
    { id: 201, date: '2024-04-24 11:30', operator: 'รุ่งนภา แจ่มใส', action: 'sale', target: 'GF-0001', details: 'ขายพร้อมรถรุ่น Wave 110i #INV-8820', location: 'คลังสินค้าหลัก', amount: -1 },
    { id: 202, date: '2024-04-24 10:45', operator: 'วิภาวี สุขใจ', action: 'sale', target: 'GF-0002', details: 'ขายพร้อมรถรุ่น Scoopy i #INV-8821', location: 'คลังหน้าร้าน', amount: -2 },
    { id: 203, date: '2024-04-23 16:20', operator: 'สมชาย สายลม', action: 'sale', target: 'GF-0005', details: 'ขายหน้าร้าน (เงินสด) #CSH-1102', location: 'คลังของแถม', amount: -1 },
    { id: 204, date: '2024-04-23 14:15', operator: 'สมชาย สายลม', action: 'sale', target: 'SP-1201', details: 'เบิกขายอะไหล่บริการ #SV-4401', location: 'คลังอะไหล่', amount: -4 },
];

export const MOCK_GENERAL_AUDIT: AuditRecord[] = [
    { id: 1, date: '2024-04-24 10:15', operator: 'สมชาย สายลม', action: 'add', target: 'GF-0001', details: 'เพิ่มสต๊อกสินค้าใหม่จากใบรับ #IN-9901', location: 'คลังหลัก', amount: 50 },
    { id: 2, date: '2024-04-24 09:30', operator: 'วิภาวี สุขใจ', action: 'edit', target: 'SP-1201', details: 'แก้ไขราคาต่อหน่วย จาก 400 เป็น 420', location: 'คลังอะไหล่' },
    { id: 3, date: '2024-04-23 15:45', operator: 'ธวัชชัย แข็งแรง', action: 'transfer', target: 'GF-0002', details: 'โอนย้ายไปสาขาเชียงใหม่ #TR-4420', location: 'คลังของแถม', amount: 20 },
    { id: 4, date: '2024-04-23 11:20', operator: 'รุ่งนภา แจ่มใส', action: 'edit', target: 'GF-0005', details: 'ปรับปรุงสต๊อก (ตรวจนับจริงขาด 2 รายการ)', location: 'คลังหน้าร้าน', amount: -2 },
    { id: 5, date: '2024-04-22 14:00', operator: 'ปิยะ พัฒนา', action: 'delete', target: 'SP-2240', details: 'ลบรายการสินค้าที่ยกเลิกการผลิต', location: 'คลังพักสินค้า' },
];
