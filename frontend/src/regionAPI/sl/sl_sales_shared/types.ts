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

export interface SalesBookingFormData {
  booking_code: string;
  booking_date: string;
  branch_id: number;
  customer_id: string;
  quotation_no: string;
  credit_approval_no: string;
  prefix: string;
  first_name: string;
  last_name: string;
  booker_code: string;
  salesperson_code: string;
  tax_rate: number;
  product_type: string;
  vehicle_brand: string;
  vehicle_model: string;
  warehouse_code: string;
  vehicle_style: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
  size: string;
  vehicle_status: string;
  vehicle_price: number;
  vehicle_discount: number;
  accessories: SalesAccessoryItem[];
  remark: string;
  po_no: string;
  proratePolicyNo: string;
  invoice_no: string;
  invoice_date: string;
  refund_number: string;
  deposit_refund_date: string;
  debt_reduction_number: string;
  debt_reduction_date: string;
  total_price: number;
  total_price_vat: number;
  standard_price: number;
  booking_date_succeed: string;
  sale_code: string;
  vehicle: {
    brand_name: string;
    model_name: string;
    color_name: string;
    chassis_no: string;
    year: string;
  };
  salesperson: string;
  sale_date: string;
  sale_price: number;
  discount: number;
  net_price: number;
  payment_type: 'cash' | 'finance';
  finance_amount: number;
  

  
}

export interface SalesBookingItem extends SalesBookingFormData {
  id: number;
  vehicle_net: number;
  accessory_total: number;
  grand_total: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
  updated_at?: string;
}

export interface SalesOrderFormData {
  booking_code: string;
  booking_date: string;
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
  proratePolicyNo: string;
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
  variant: string;
  color_name: string;
  size: string;
  grand_total: number;
  order_code: string;
  order_date: string;
  order_type: string;
  brand: string;
  model: string;
  salesperson_code: string;
  first_name: string;
  last_name: string;

}

export interface SalesOrderSummary {
  giftTotal: number;
  netVehiclePrice: number;
  insuranceTotal: number;
  totalDue: number;
  balance: number;
}
