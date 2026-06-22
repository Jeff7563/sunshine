export const SUPPLIERS_UI_ONLY: any[] = [];

export const PRODUCTS_UI_ONLY: any[] = [];

export const WAREHOUSES_UI_ONLY: any[] = [];

export const INITIAL_FORM = {
    branch: 'RT',
    poNo: '',
    employee: 'SP137',
    deliveryNote: '',
    invoiceNo: '',
    credit: 0,
    discountPercent: 0,
    receiveDate: new Date().toISOString().split('T')[0],
    supplierCode: '',
    supplierName: '',
    refDoc: '',
    deliveryDate: '',
    invoiceDate: '',
    invoiceReceivedDate: '',
    dueDate: '',
    vatRate: 7.00,
    receiveNo: '',
    paymentType: 'credit', 
    vatType: 'exclude', 
    discountItemBaht: false,
    warehouseCode: 'RT',
    warehouseName: 'คลังหน้าร้าน (Main)',
    remark: '',
    recordedBy: '',
    recordedAt: ''
};

export const BRANCHES_UI_ONLY: any[] = [];

export const EMPLOYEES_UI_ONLY: any[] = [];
