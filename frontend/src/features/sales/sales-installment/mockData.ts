// Mock data สำหรับ Sales Edit Installment
// แยกออกจาก component เพื่อให้โค้ดเรียบร้อยและสามารถแทนที่ด้วย API จริงได้ง่าย

export interface SalesEditInstallmentInquiryRow {
    id: number;
    contract_no: string;
    contract_date: string;
    full_name: string;
    chassis_no: string;
    status: string;
}

export const MOCK_SALES_INSTALLMENT_INQUIRY_ROWS: SalesEditInstallmentInquiryRow[] = [
    {
        id: 1,
        contract_no: 'CNT-2564-0001',
        contract_date: '2024-01-15',
        full_name: 'นายสมชาย วงศ์สกุล',
        chassis_no: 'MH1ABCD123456789',
        status: 'ปกติ',
    },
    {
        id: 2,
        contract_no: 'CNT-2564-0002',
        contract_date: '2024-02-10',
        full_name: 'นางสาวมาลี รักดี',
        chassis_no: 'MH1EFGH987654321',
        status: 'ปิดบัญชี',
    },
    {
        id: 3,
        contract_no: 'CNT-2564-0003',
        contract_date: '2024-03-05',
        full_name: 'นายวิชัย สุขใจ',
        chassis_no: 'MH1IJKL111222333',
        status: 'ปกติ',
    },
];

export const MOCK_SALES_INSTALLMENT_CONTRACT = {
    contract_no: 'CNT-2564-0001',
    branch: 'สำนักงานใหญ่',
    customer_code: 'C-001234',
    chassis_no: 'MH1ABCD123456789',
    prefix: 'นาย',
    first_name: 'สมชาย',
    last_name: 'วงศ์สกุล',
    booking_no: 'BK-2564-0001',
    contract_date: '2024-01-15',
    paid_amount: '85000',
    sale_price: '89000',
    shop_price: '92000',
};
