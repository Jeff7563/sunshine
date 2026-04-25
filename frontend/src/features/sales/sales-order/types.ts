export interface SalesOrderGiftItem {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface SalesOrderFormData {
  accessories: any;
  customerCode: string;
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
}

export interface SalesOrderSummary {
  giftTotal: number;
  netVehiclePrice: number;
  insuranceTotal: number;
  totalDue: number;
  balance: number;
}
