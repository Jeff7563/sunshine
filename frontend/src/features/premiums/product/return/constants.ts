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
    warehouse?: string;
    invoiceRef?: string;
    returnType?: string;
    reason?: string;
}

export const RETURN_RECORDS_UI_ONLY: ReturnRecord[] = [
    {
        id: 1,
        docNo: 'RTN-26040001',
        date: '2026-04-28',
        time: '10:30',
        itemCode: 'GIFT-001',
        itemName: 'หมวกกันน็อกเต็มใบ Premium',
        invoiceNo: 'INV-26040077',
        returnQty: 1,
        amount: 999,
        status: 'สำเร็จ',
        customerName: 'นางสาวดวงดาว ดาวค้างฟ้า',
        warehouse: '01',
        invoiceRef: 'INV-26040077',
        returnType: 'normal',
    },
    {
        id: 2,
        docNo: 'RTN-26040002',
        date: '2026-04-29',
        time: '14:20',
        itemCode: 'SPARE-021',
        itemName: 'ถุงมือขี่รถกันลื่น',
        invoiceNo: 'INV-26040079',
        returnQty: 2,
        amount: 780,
        status: 'รอดำเนินการ',
        customerName: 'นายสมชาย ใจดี',
        warehouse: '02',
        invoiceRef: 'INV-26040079',
        returnType: 'defect',
    },
];

export const DEMO_RETURN_ITEMS = [
    {
        id: 1,
        itemCode: 'GIFT-001',
        itemName: 'หมวกกันน็อกเต็มใบ Premium',
        returnQty: 1,
        unitPrice: 999,
        amount: 999,
        condition: 'สมบูรณ์',
    },
    {
        id: 2,
        itemCode: 'SPARE-021',
        itemName: 'ถุงมือขี่รถกันลื่น',
        returnQty: 2,
        unitPrice: 390,
        amount: 780,
        condition: 'ชำรุดเล็กน้อย',
    },
];

export const INITIAL_FORM = {
    docNo: '',
    date: new Date().toISOString().split('T')[0] ?? '',
    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    customerCode: '',
    customerName: '',
    invoiceRef: '',
    reason: '',
    warehouse: '01',
    returnType: 'normal',
    status: 'รอดำเนินการ',
};
