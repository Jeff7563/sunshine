export interface SalesOrderGiftItem {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface SalesAccessoryItem {
  id: number;
  code: string;
  name: string;
  is_gift: 'Y' | 'N' | 'A';
  quantity: number;
  unit_price: number;
  discount: number;
  source: 'internal' | 'external';
}

export interface SalesOrderFormData {
  accessories: SalesAccessoryItem[];
  branch_id: number;
  salesPersonId: string;
  salesPersonName: string;
  salesDate: string;
  contractDate: string;
  bookingNo: string;
  creditApprovalNo: string;
  quotationNo: string;
  customerId: string;
  prefix: string;
  licensePlate: string;
  firstName: string;
  lastName: string;
  vatRate: number;
  saleType: string;
  vatType : string;
  paymentMethod: string;
  printAddress: string;
  cashDiscount: number;
  invoiceNumber : string;
  invoiceDate: string;
  creditTerm: number;
  dueDate: string;
  salespersonId: string;
  salespersonName: string;
  externalCommission: number;
  giftValue: number;
  otherExpenses: number;
  debitNoteNo: string;
  debitNoteAmount: number;
  debitNoteDate: string;
  referrerId: string;
  referrerName: string;
  referrer : string;
  referrerCommission: number;
  salespersonCommission: number;
  releaseDocumentNo: string;
  releaseDate: string;
  prorateDocumentNo: string;
  insurancePolicyNo: string;
  customerCode: string;
  insuranceDocumentNo: string;
  prorateAmount: number;
  prorateCost: number;
  insuranceAmount: number;
  insuranceCost: number;
  paymentItems: any[];
  customerName: string;
  customerPhone: string;
  productCode: string;
  productName: string;
  chassisNo: string;
  color: string;
  gifts: SalesOrderGiftItem[];
  vehiclePrice: number;
  discount: number;
  downPayment: number;
  salesActivity: string;
  saleDocumentNo: string;
  idCardReceived: boolean;
  contractSigned: boolean;
  hasInsurance: boolean;
  insurancePremium: number;
  hasCompulsory: boolean;
  compulsoryPremium: number;
  paidAmount: number;
  remark: string;
  commission : number;
  releaseNo : string;
  approvalNo : string;
  taxInvoiceNo : string;
  taxInvoiceDate : string;
  creditNoteAmount : number;
  otherNotes: string;

}

export interface SalesOrderSummary {
  giftTotal: number;
  netVehiclePrice: number;
  insuranceTotal: number;
  totalDue: number;
  balance: number;
}
