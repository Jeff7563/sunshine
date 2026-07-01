// Tax Invoice Types

export interface TaxInvoiceLineItem {
  id: number;
  itemCode: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  amount: number;
  discount?: number;
  notes?: string;
}

export interface TaxInvoiceForm {
  docNo: string;
  date: string;
  time: string;
  warehouse: string;
  customerName: string;
  customerAddress: string;
  customerTaxId: string;
  invoiceRefNo: string;
  invoiceRefDate: string;
  documentType: 'receipt' | 'tax-invoice' | 'combined';
  vatOption: 'exclude' | 'include';
  remarkHeader: string;
  
  // New Fields
  sellingBranch: string;
  invoiceDate: string;
  salesPerson: string;
  invoiceNo: string;
  withdrawalNo: string;
  customerCode: string;
  salesLevel: string;
  taxRate: number;
  receiptNo: string;
  dueDate: string;
  referToDeposit: string;
  discountPercent: number;
  creditDays: number;
  itemDescription: string;
  depositAmount: number;
  invoiceNoRefAR: string;
  depositInvoice: string;
  remark: string;
  discountItemsInBaht: boolean;
  chassisNumber: string;
  paymentType: 'cash' | 'credit';
}

export interface TaxInvoiceDocument {
  id: number;
  docNo: string;
  date: string;
  customerName: string;
  warehouse: string;
  totalAmount: number;
  vatAmount: number;
  status: 'draft' | 'issued' | 'cancelled';
  createdDate: string;
  createdBy: string;
  invoiceItems: TaxInvoiceLineItem[];
}

export type TaxInvoiceView = 'list' | 'entry';
export type TaxInvoiceTab = 'info' | 'items';
