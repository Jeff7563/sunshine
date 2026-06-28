export interface DocPurchaseRequestItem {
  itemId: number;
  purchaseRequestId: number;
  lineNo: number;
  productType: string;
  vehicleId: number | null;
  stockBalanceId: number | null;
  conditionId: number | null;
  quantity: string;
  unitPrice: string;
  totalPrice: string;
}

export interface DocPurchaseRequestRecord {
  purchaseRequestId: number;
  requestCode: string;
  requestDate: string;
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
  quotationId: number | null;
  quotationCode: string | null;
  goodsValue: string;
  vatAmount: string;
  grandTotal: string;
  remark: string | null;
  companyOsId: number | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  items: DocPurchaseRequestItem[];
}

export interface DocPurchaseRequestItemPayload {
  lineNo: number;
  productType: string;
  vehicleId?: number | null;
  stockBalanceId?: number | null;
  conditionId?: number | null;
  quantity: string | number;
  unitPrice: string | number;
  totalPrice: string | number;
}

export interface DocPurchaseRequestCreatePayload {
  requestCode: string;
  requestDate: string;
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
  quotationId?: number | null;
  quotationCode?: string | null;
  goodsValue: string | number;
  vatAmount: string | number;
  grandTotal: string | number;
  remark?: string | null;
  items: DocPurchaseRequestItemPayload[];
}
