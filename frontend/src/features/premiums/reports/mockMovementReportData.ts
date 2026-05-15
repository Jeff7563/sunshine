/**
 * ข้อมูลจำลองและ Interface สำหรับหน้ารายงานความเคลื่อนไหวสินค้า (Inventory Movement Report)
 */

export interface MovementRecord {
    date: string;
    doc: string;
    type: string;
    desc: string;
    in: number;
    out: number;
    balance: number;
    user: string;
}

export const MOCK_MOVEMENT_DATA: MovementRecord[] = [
    { date: '2024-04-01 09:30', doc: 'REC2404-001', type: 'RECEIVE', desc: 'รับสินค้าเข้าจากสำนักงานใหญ่', in: 100, out: 0, balance: 100, user: 'Admin' },
    { date: '2024-04-05 14:20', doc: 'ISS2404-012', type: 'ISSUE', desc: 'เบิกจ่ายเพื่อการส่งเสริมการขาย', in: 0, out: 20, balance: 80, user: 'Somchai' },
    { date: '2024-04-10 10:15', doc: 'TRA2404-005', type: 'TRANSFER', desc: 'โอนย้ายไปสาขาบางนา', in: 0, out: 10, balance: 70, user: 'Admin' },
    { date: '2024-04-15 16:45', doc: 'REC2404-015', type: 'RECEIVE', desc: 'คืนสินค้าจากการเบิกเกิน', in: 5, out: 0, balance: 75, user: 'Wichai' },
];

export const INITIAL_MOVEMENT_FILTERS = {
    fromDate: '2024-04-01',    // วันที่เริ่มต้น
    toDate: '2024-04-25',      // วันที่สิ้นสุด
    productGroup: '',          // กลุ่มสินค้า
    branch: '',                // สาขา/คลัง
    fromPartNo: '',            // เริ่มต้นที่รหัสสินค้า
    toPartNo: '',              // ถึงรหัสสินค้า
};
