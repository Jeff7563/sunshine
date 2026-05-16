/**
 * ข้อมูลจำลองและ Interface สำหรับหน้ารายงานการรับสินค้า (Receiving Report)
 */

export interface ReceivingRecord {
    date: string;
    id: string;
    inv: string;
    vendor: string;
    type: string;
    count: number;
    total: number;
    status: string;
}

export const MOCK_RECEIVING_DATA: ReceivingRecord[] = [
    { date: '2024-04-20', id: 'RCV-001', inv: 'INV-44201', vendor: 'INDEX THAILAND CO., LTD.', type: 'ซื้อสินค้า', count: 12, total: 24500, status: 'สำเร็จ' },
    { date: '2024-04-21', id: 'RCV-002', inv: 'TR-101', vendor: 'สาขาสำนักงานใหญ่', type: 'รับโอน', count: 5, total: 0, status: 'สำเร็จ' },
    { date: '2024-04-22', id: 'RCV-003', inv: 'INV-44205', vendor: 'HONDA ACCESS CO., LTD.', type: 'ซื้อสินค้า', count: 45, total: 52000, status: 'สำเร็จ' },
    { date: '2024-04-24', id: 'RCV-004', inv: 'INV-44210', vendor: 'BP CASTROL THAILAND', type: 'ซื้อสินค้า', count: 8, total: 7700, status: 'รอดำเนินการ' },
];

export const INITIAL_RECEIVING_FILTERS = {
    fromDate: '2024-04-01',    // วันที่เริ่มต้น
    toDate: '2024-04-25',      // วันที่สิ้นสุด
    branch: '',                // สาขา/คลัง
    vendor: '',                // ผู้จำหน่าย
    productGroup: '',          // กลุ่มสินค้า
    invoiceNo: '',             // เลขที่ใบส่งของ
    receiveType: 'all',        // ประเภทการรับ (ทั้งหมด/ซื้อ/โอน/อื่นๆ)
};
