export const MOCK_CAR_RESERVATIONS = [
    {
        id: 1,
        booking_no: 'BK-26040001',
        booking_date: '2026-04-20',
        branch_name: 'สำนักงานใหญ่',
        sales_code: 'S001',
        sales_name: 'สมชาย รักดี',
        customer_name: 'นางสาว ดวงดาว ดาวค้างฟ้า',
        brand_name: 'HONDA',
        model_name: 'WAVE 110i',
        type_name: 'Standard',
        color_name: 'แดง-เทา',
        product_type: 'รถจักรยานยนต์',
        booking_source: 'ipad' as const,
        deposit_amount: 1000,
        status: 'รอส่งมอบ',
        payment_type: 'เงินสด'
    },
    {
        id: 2,
        booking_no: 'BK-26040002',
        booking_date: '2026-04-21',
        branch_name: 'สาขารัชดาภิเษก',
        sales_code: 'S002',
        sales_name: 'วิมล มุ่งมั่น',
        customer_name: 'นาย สมชาย สายสมร',
        brand_name: 'YAMAHA',
        model_name: 'FINN',
        type_name: 'ล้อแม็ก',
        color_name: 'น้ำเงิน',
        product_type: 'รถจักรยานยนต์',
        booking_source: 'general' as const,
        deposit_amount: 2000,
        status: 'ส่งมอบแล้ว',
        payment_type: 'เงินผ่อน'
    }
];
