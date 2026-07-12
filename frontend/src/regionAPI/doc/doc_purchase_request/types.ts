// response ของ backend เป็น camelCase — payload ตอน create ยังเป็น snake_case (ดู DocPurchaseUpsertPayload)
export interface DocPurchaseRequestRecord {
  purchaseRequestId: number;
  requestCode: string;
  requestDate: string;
  status: string;
  quotationId?: number | null;
  quotationCode?: string | null;
  branchCode?: string | null;
  branchName?: string | null;
  salespersonCode?: string | null;
  salespersonName?: string | null;
  customerId?: number | null;
  customerCode?: string | null;
  customerName?: string | null;
  customerAddress?: string | null;
  taxId?: string | null;
  goodsValue: number;
  vatAmount: number;
  grandTotal: number;
  remark?: string | null;
  companyOsId?: number | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type DocPurchaseRequest = DocPurchaseRequestRecord;

export interface DocPurchaseUpsertPayload {
  purchase_request_id: number;
  request_code: string;
  request_date: string;
  status: string;
  branch_code?: string;
  branch_name?: string;
  salesperson_code?: string;
  salesperson_name?: string;
  customer_id?: number;
  customer_code?: string;
  customer_name?: string;
  customer_address?: string;
  tax_id?: string;
  quotation_id?: number;
  quotation_code?: string;
  goods_value: number;
  vat_amount: number;
  grand_total: number;
  remark?: string;
  company_os_id?: number;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export type DocPurchaseRequest = DocPurchaseUpsertPayload;

export interface DocPurchaseRequestItemRecord {
  item_id: number;
  purchase_request_id: number;
  line_no: number;
  product_type: string;
  vehicle_id?: number;
  stock_balance_id?: number;
  condition_id?: number;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export type DocPurchaseRequestItem = DocPurchaseRequestItemRecord;

export interface CreatePurchaseRequestInputRecord {
  request_code: string;
  request_date: string;
  status: string;
  branch_code?: string;
  branch_name?: string;
  salesperson_code?: string;
  salesperson_name?: string;
  customer_id?: number;
  customer_code?: string;
  customer_name?: string;
  customer_address?: string;
  tax_id?: string;
  quotation_id?: number;
  quotation_code?: string;
  goods_value: number;
  vat_amount: number;
  grand_total: number;
  remark?: string;
  items: CreatePurchaseRequestItemInput[];
  actor: string;
}

export type CreatePurchaseRequestInput = CreatePurchaseRequestInputRecord;

export interface CreatePurchaseRequestItemInputRecord {
  line_no: number;
  product_type: string;
  vehicle_id?: number;
  stock_balance_id?: number;
  condition_id?: number;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export type CreatePurchaseRequestItemInput = CreatePurchaseRequestItemInputRecord;



export type DocPurchaseRequestCreatePayload = CreatePurchaseRequestInput;
