export interface WithdrawalItem {
  code: string;
  name: string;
  orderQty: number;
  receiveQty: number;
  net: number;
  bo: string; // 'Y' | 'N'
  free: string; // 'Y' | 'N'
  unitPrice: number;
  total: number;
  stock: number;
}

export interface WithdrawalRecord {
  id: number;
  docNo: string;
  date: string;
  customer: string;
  total: number;
  status: string;
}

export interface InquiryRecord {
  docNo: string;
  date: string;
  customer: string;
  amount: number;
}

export interface WithdrawalFormData {
  saleType: string;
  saleTypeCode: string;
  docNo: string;
  date: string;
  branch: string;
  salePerson: string;
  customerCode: string;
  customerName: string;
  campaignCode: string;
  tankNo: string;
  fromHistory: boolean;
  discountRule: string;
  shippingLocation: string;
  vatType: string;
  discountItemBaht: boolean;
  remark: string;
  invoiceRef: string;
  vatRate: number;
  discountRate: number;
  saleLevel: string;
  autoInvoice: boolean;
  contractNo: string;
}
