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

export const RETURN_RECORDS_UI_ONLY: ReturnRecord[] = [];

export const DEMO_RETURN_ITEMS: Array<{
    id: number;
    itemCode: string;
    itemName: string;
    returnQty: number;
    unitPrice: number;
    amount: number;
    condition: string;
}> = [];

export const INITIAL_FORM = {
    docNo: '',
    date: new Date().toISOString().split('T')[0] ?? '',
    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),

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

    paymentType: 'cash' as 'cash' | 'credit',
    vatOption: 'exclude' as 'include' | 'exclude',

    warehouse: '',
    returnType: 'normal',
    status: 'รอดำเนินการ',
    invoiceRef: '',
    reason: '',
};

export type ReturnFormType = typeof INITIAL_FORM;
