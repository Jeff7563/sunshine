/**
 * ข้อมูลจำลองและ Interface สำหรับหน้าบันทึกใบเบิกสินค้าพรีเมียม / อะไหล่
 */

export interface WithdrawalItem {
    code: string;
    name: string;
    orderQty: number;
    receiveQty: number;
    net: number;
    bo: string;
    free: string;
    unitPrice: number;
    disc1: number;
    disc2: number;
    disc3: number;
    total: number;
    stock?: number;
    id?: string;
}

export const MOCK_INQUIRY_RECORDS = [
    { id: 1, docNo: '01PK-260400265', date: '2024-04-22', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 1845, status: 'เบิกแล้ว' },
    { id: 2, docNo: '01PK-260400264', date: '2024-04-21', customer: 'นาย ดาวอังคาร อยู่ดาวนาแม็ก', total: 1250, status: 'เบิกแล้ว' },
];

export const MOCK_RECORDS = [
    { id: 1, docNo: '01PK-260400265', date: '22/04/2026', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 1845.00, status: 'เบิกแล้ว' },
    { id: 2, docNo: '01PK-260400264', date: '21/04/2026', customer: 'นาย ดาวอังคาร อยู่ดาวนาแม็ก', total: 1250.00, status: 'เบิกแล้ว' },
];

export const INITIAL_WITHDRAWAL_ITEMS: WithdrawalItem[] = [
    { code: '16700-KWW-641', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 2000, disc1: 10, disc2: 0, disc3: 0, total: 1800, name: 'ชุดปั๊มน้ำมันเชื้อเพลิง110รุ่นกลาง', stock: 10 },
    { code: '17572-KWB-600', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 50, disc1: 10, disc2: 0, disc3: 0, total: 45, name: 'โอริงปั๊มน้ำมัน', stock: 5 },
];
