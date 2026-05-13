/**
 * ข้อมูลจำลองและ Interface สำหรับหน้าบันทึกคืนสินค้า / เปลี่ยนสินค้า
 */

export interface ReturnRecord {
    id: number;
    docNo: string;
    date: string;
    time: string;
    itemCode: string;
    itemName: string;
    invoiceNo: string;
    returnQty: number;
    amount: number;
    status: string;
    customerName?: string;
}

export const MOCK_RECORDS: ReturnRecord[] = [
    { id: 1, docNo: 'RTN-26040001', date: '2026-04-24', time: '10:30', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-00123', returnQty: 1, amount: 280.15, status: 'สำเร็จ' },
    { id: 2, docNo: 'RTN-26040002', date: '2026-04-23', time: '14:45', itemCode: '64330-K58-TC0ZD', itemName: 'ฝาครอบข้างขวา', invoiceNo: 'INV-00124', returnQty: 2, amount: 251.50, status: 'สำเร็จ' },
];

export const INITIAL_FORM_STATE = {
    docNo: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    customerName: '',
    invoiceRef: '',
    reason: '',
    warehouse: '01 (สำนักงานใหญ่)',
    returnType: 'normal',
    status: 'รอดำเนินการ'
};
