export interface DocQuotationItem {
  itemId: number;
  quotationId: number;
  lineNo: number;
  productType: string;
  vehicleId: number | null;
  stockBalanceId: number | null;
  conditionId: number | null;
  quantity: string;
  unitPrice: string;
  totalPrice: string;
}

export interface DocQuotationRecord {
  quotationId: number;
  quotationCode: string;
  quotationDate: string;
  status: string;
  branchCode: string | null;
  branchName: string | null;
  salespersonCode: string | null;
  salespersonName: string | null;
  customerId: number | null;
  customerCode: string | null;
  customerName: string | null;
  customerAddress: string | null;
  taxId: string | null;
  goodsValue: string;
  vatAmount: string;
  grandTotal: string;
  companyOsId: number | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  items: DocQuotationItem[];
}

export interface DocQuotationItemPayload {
  lineNo: number;
  productType: string;
  vehicleId?: number | null;
  stockBalanceId?: number | null;
  conditionId?: number | null;
  quantity: string | number;
  unitPrice: string | number;
  totalPrice: string | number;
}

export interface DocQuotationCreatePayload {
  quotationCode: string;
  quotationDate: string;
  status: string;
  branchCode?: string | null;
  branchName?: string | null;
  salespersonCode?: string | null;
  salespersonName?: string | null;
  customerId?: number | null;
  customerCode?: string | null;
  customerName?: string | null;
  customerAddress?: string | null;
  taxId?: string | null;
  goodsValue: string | number;
  vatAmount: string | number;
  grandTotal: string | number;
  items: DocQuotationItemPayload[];
}

export interface DocQuotationUpdateStatusPayload {
  status: string;
}
