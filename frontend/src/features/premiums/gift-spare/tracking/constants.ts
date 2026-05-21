/**
 * ข้อมูลคงที่และ ui Data สำหรับระบบติดตามใบสั่งซื้อ
 */

export const ORDERS_UI_ONLY = [
    {
        orderId: 'PO-2024-001',
        customerName: 'เบส สาวมข.',
        email: 'somchai@email.com',
        phone: '081-234-5678',
        status: 'shipped',
        statusLabel: 'จัดส่งเรียบร้อย',
        statusType: 'SUCCESS',
        trackingNumber: 'TH1234567890',
        orderDate: '2024-04-25 10:30',
        items: [
            { name: 'หมวกกันน็อกเต็มใบ', qty: 2, price: 1200 },
            { name: 'ถุงมือการ์ด', qty: 1, price: 850 }
        ],
        total: 3250,
        timeline: [
            { label: 'รับคำสั่งซื้อ', time: '25 เม.ย. 10:30', active: true },
            { label: 'กำลังเตรียมสินค้า', time: '25 เม.ย. 14:15', active: true },
            { label: 'จัดส่งแล้ว', time: '26 เม.ย. 09:00', active: true },
            { label: 'ได้รับสินค้า', time: '27 เม.ย. 15:40', active: true }
        ]
    },
    {
        orderId: 'PO-2024-002',
        customerName: 'เบสตัวเล็ก สาวผมทอง',
        email: 'wipada@email.com',
        phone: '089-876-5432',
        status: 'processing',
        statusLabel: 'กำลังเตรียมสินค้า',
        statusType: 'INFO',
        trackingNumber: 'TH9876543210',
        orderDate: '2024-04-28 09:15',
        items: [
            { name: 'เสื้อแจ็คเก็ตการ์ด', qty: 1, price: 2450 }
        ],
        total: 2450,
        timeline: [
            { label: 'รับคำสั่งซื้อ', time: '28 เม.ย. 09:15', active: true },
            { label: 'กำลังเตรียมสินค้า', time: '28 เม.ย. 13:45', active: true },
            { label: 'จัดส่งแล้ว', time: '-', active: false },
            { label: 'ได้รับสินค้า', time: '-', active: false }
        ]
    }
];

export const IN_TRANSIT_UI_ONLY = [
    {
        transfer_code: 'TR-6705-001',
        transfer_date: '2024-05-01',
        transfer_type: 'โอนระหว่างสาขา',
        from_name: 'คลังสินค้าหลัก (HQ)',
        to_name: 'สาขาบางนา',
        approver: 'ประเสริฐ จิตใจมุ่งหมั่น',
        qty: 45
    },
    {
        transfer_code: 'TR-6705-002',
        transfer_date: '2024-05-02',
        transfer_type: 'ส่งคืนผู้จำหน่าย',
        from_name: 'คลังสินค้าหลัก (HQ)',
        to_name: 'บริษัท ไทยฮอนด้า จำกัด',
        approver: 'ลูฟี่ มั่งมี',
        qty: 12
    },
    {
        transfer_code: 'TR-6705-003',
        transfer_date: '2024-05-03',
        transfer_type: 'รับสินค้าจาก Vendor',
        from_name: 'บริษัท เอ.พี. ฮอนด้า จำกัด',
        to_name: 'คลังสินค้าพรีเมียม',
        approver: 'ประเสริฐ จิตใจมุ่งหมั่น',
        qty: 150
    }
];
