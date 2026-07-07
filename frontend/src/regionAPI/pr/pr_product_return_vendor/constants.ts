export const INITIAL_FORM = {
    docNo: '',
    branch: '',
    employee: '',
    supplierCode: '',
    supplierName: '',
    returnDate: new Date().toISOString().split('T')[0] ?? '',
    invoiceNo: '',
    invoiceRef: '',
    invoiceDate: '',
    poCode: '',
    creditNoteNo: '',
    debitNoteNo: '',
    debitNoteDate: '',
    vatRate: 7,
    dueDate: '',
    vatType: 'exclude' as 'include' | 'exclude',
    remark: '',
};

export type ReturnVendorFormData = typeof INITIAL_FORM;

export interface ReturnVendorInquiryRecord {
    id: number;
    docNo: string;
    date: string;
    vendor: string;
    total: number;
    status: string;
    branch: string;
    employee: string;
    supplierCode: string;
    supplierName: string;
}

export const INQUIRY_RECORDS_UI_ONLY: ReturnVendorInquiryRecord[] = [];

export interface ReturnVendorItem {
    id: number;
    code: string;
    name: string;
    qty: number;
    unit: string;
    price: number;
    discount: number;
    total: number;
}

export const DEMO_ITEMS: ReturnVendorItem[] = [];
