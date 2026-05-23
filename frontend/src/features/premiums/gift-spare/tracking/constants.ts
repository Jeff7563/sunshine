export const ORDERS_UI_ONLY = [
    {
        orderId: 'PO-2024-001',
        orderDate: '15/04/2026',
        email: 'customer@example.com',
        phone: '081-234-5678',
        customerName: 'บริษัท ไทยฮอนด้า จำกัด',
        trackingNumber: 'TH1234567890',
        status: 'shipped',
        statusLabel: 'จัดส่งแล้ว',
        statusType: 'SUCCESS',
        total: 12500,
        timeline: [
            { label: 'รับคำสั่งซื้อ', time: '09:00', active: true },
            { label: 'เตรียมสินค้า', time: '11:30', active: true },
            { label: 'กำลังจัดส่ง', time: '14:00', active: true },
            { label: 'ส่งมอบแล้ว', time: '--:--', active: false },
        ],
        items: [
            { name: 'หมวกกันน็อค Sunshine V.1', qty: 10, price: 250 },
            { name: 'เสื้อแจ็คเก็ต Sunshine Racing', qty: 5, price: 850 },
        ],
    },
    {
        orderId: 'PO-2024-002',
        orderDate: '18/04/2026',
        email: 'vendor@ap-honda.com',
        phone: '02-123-4567',
        customerName: 'บริษัท เอ.พี. ฮอนด้า จำกัด',
        trackingNumber: 'TH9876543210',
        status: 'processing',
        statusLabel: 'กำลังเตรียมสินค้า',
        statusType: 'PENDING',
        total: 8400,
        timeline: [
            { label: 'รับคำสั่งซื้อ', time: '08:15', active: true },
            { label: 'เตรียมสินค้า', time: '10:00', active: true },
            { label: 'กำลังจัดส่ง', time: '--:--', active: false },
            { label: 'ส่งมอบแล้ว', time: '--:--', active: false },
        ],
        items: [
            { name: 'โซ่ขับเคลื่อน DID', qty: 30, price: 280 },
        ],
    },
];

export const IN_TRANSIT_UI_ONLY = [
    {
        transfer_code: 'TR-2604001',
        transfer_date: '20/04/2026',
        transfer_type: 'คลัง → สาขา',
        from_name: 'คลังหลัก (WH1)',
        to_name: 'สาขา RT',
        qty: 5,
    },
    {
        transfer_code: 'TR-2604002',
        transfer_date: '22/04/2026',
        transfer_type: 'สาขา → คลัง',
        from_name: 'สาขา RT',
        to_name: 'คลังอะไหล่',
        qty: 12,
    },
];
