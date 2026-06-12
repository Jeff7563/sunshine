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
        itemCode: 'MISC-001',
        itemName: 'ค่าบริการขนส่งด่วน',
        invoiceNo: 'INV-26040077',
        returnQty: 1,
        amount: 999,
        status: 'สำเร็จ',
        customerName: 'นางสาวดวงดาว ดาวค้างฟ้า',
        warehouse: '01',
        invoiceRef: 'INV-26040077',
        returnType: 'normal',
    },
];

export const DEMO_RETURN_ITEMS = [
    {
        id: 1,
        itemCode: 'MISC-001',
        itemName: 'ค่าบริการจัดการพิเศษ',
        returnQty: 1,
        unitPrice: 500,
        amount: 500,
        condition: 'ปกติ',
    },
];

export const INITIAL_FORM = {
    // Standard fields
    docNo: '',
    date: new Date().toISOString().split('T')[0] ?? '',
    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    
    // New requested fields
    branchCode: '',
    staffCode: '',
    customerCode: '',
    customerName: '',
    creditDays: 0,
    dueDate: '',
    taxInvoiceDate: new Date().toISOString().split('T')[0] ?? '',
    remark: '',
    taxInvoiceNo: '',
    taxRate: 7,
    discount: 0,
    salesLevel: '',
    discountItemsInBaht: false,
    
    // Type selections
    paymentType: 'cash' as 'cash' | 'credit',
    vatOption: 'exclude' as 'include' | 'exclude',
    
    // Legacy support (to avoid crashes if components expect these)
    warehouse: '01',
    returnType: 'normal',
    status: 'รอดำเนินการ',
    invoiceRef: '',
    reason: '',
};

export type ReturnFormType = typeof INITIAL_FORM;
