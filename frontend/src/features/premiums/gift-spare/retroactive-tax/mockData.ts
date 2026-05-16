/**
 * ข้อมูลจำลองสำหรับหน้าจัดการภาษีย้อนหลัง (Mock Data for Retroactive Tax)
 */

export const MOCK_TAX_RECORDS = [
    { 
        id: 1, 
        docNo: 'TAX-2605001', 
        date: '2026-05-01', 
        refDoc: 'REC-2604005', 
        branch: '01 - สำนักงานใหญ่', 
        originalTax: 1050.00, 
        adjustedTax: 1200.00, 
        difference: 150.00,
        reason: 'แก้ไขอัตราภาษีนำเข้า',
        status: 'อนุมัติแล้ว'
    },
    { 
        id: 2, 
        docNo: 'TAX-2605002', 
        date: '2026-05-05', 
        refDoc: 'RTN-2604002', 
        branch: '02 - สาขารัชดา', 
        originalTax: 540.00, 
        adjustedTax: 500.00, 
        difference: -40.00,
        reason: 'คืนส่วนต่างภาษีส่งคืนสินค้า',
        status: 'รออนุมัติ'
    },
    { 
        id: 3, 
        docNo: 'TAX-2605003', 
        date: '2026-05-14', 
        refDoc: 'SAL-2605001', 
        branch: '03 - สาขาบางนา', 
        originalTax: 2100.00, 
        adjustedTax: 2150.00, 
        difference: 50.00,
        reason: 'ปรับปรุงภาษีขายย้อนหลัง',
        status: 'อนุมัติแล้ว'
    },
];

export const MOCK_REASONS = [
    'แก้ไขอัตราภาษีนำเข้า',
    'คืนส่วนต่างภาษีส่งคืนสินค้า',
    'ปรับปรุงภาษีขายย้อนหลัง',
    'ข้อผิดพลาดจากการบันทึกข้อมูล',
    'การปรับปรุงตามรอบบัญชี'
];
