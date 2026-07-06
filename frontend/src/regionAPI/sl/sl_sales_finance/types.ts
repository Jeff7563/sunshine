import type { SalesAccessoryItem, SalesOrderFormData } from '@/regionAPI/sl/sl_sales_shared/types';

export type SalesFinanceAccessoryItem = SalesAccessoryItem;

export interface SalesFinancePaymentItem {
    id: number;
    paidBy: string;
    label: string;
    hasTax: boolean;
    amount: number;
    discount: number;
}

export type SalesFinanceFormData = Omit<Partial<SalesOrderFormData>, 'paymentItems'> & {
    bookingNo: string;
    creditApprovalNo: string;
    quotationNo: string;
    saleDocumentNo: string;
    customerId: string;
    customerCode: string;
    prefix: string;
    firstName: string;
    lastName: string;
    customerName: string;
    financeName: string;
    vehicleName: string;
    insuranceProvider: string;
    partner: string;
    bankName: string;
    distributorName: string;
    salesUserName: string;
    financeTermName: string;
    deliveryDate: string;
    referenceDocumentNo: string;
    balance: number;
    chassisNo: string;
    licensePlate: string;
    productCode: string;
    vatRate: number;
    saleType: 'cash' | 'finance';
    vatType: 'include' | 'exclude';
    paymentMethod: string;
    printAddress: string;
    vehiclePrice: number;
    cashDiscount: number;
    invoiceNumber: string;
    invoiceDate: string;
    creditTerm: number;
    dueDate: string;
    salespersonId: string;
    salespersonCommission: number;
    releaseDocumentNo: string;
    releaseDate: string;
    externalCommission: number;
    giftValue: number;
    otherExpenses: number;
    debitNoteNo: string;
    debitNoteAmount: number;
    salesActivity: string;
    referrer: string;
    remark: string;
    prorateDocumentNo: string;
    insurancePolicyNo: string;
    prorateAmount: number;
    prorateCost: number;
    insuranceDocumentNo: string;
    insuranceAmount: number;
    insuranceCost: number;
    paymentItems: SalesFinancePaymentItem[];
    standardPrice: number;
    accessoryPrice: number;
    financeCommission: number;
    salesCommission: number;
    netVehiclePrice: number;
    downPayment: number;
    pratimaPolicyNo: string;
    pratimaAmount: number;
    pratimaCost: number;
};

export interface SalesFinanceItem extends SalesFinanceFormData {
    id: number;
    status: 'pending' | 'completed' | 'cancelled';
    balance: number;
    grand_total: number;
}
