// response ของ backend เป็น camelCase (quotation_to_json) — ส่วน payload ตอน create ยังเป็น snake_case
// ตาม CreateQuotationInput สองอย่างนี้ไม่เหมือนกัน อย่ารวมเป็น type เดียว
export interface DocQuotationRecord {
  quotationId: number;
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
  goodsValue: number;
  vatAmount: number;
  grandTotal: number;
  companyOsId?: number | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
  items?: DocQuotationItemRecord[];
}

export type DocQuotation = DocQuotationRecord;

export interface DocQuotationItemRecord {
  itemId: number;
  quotationId: number;
  lineNo: number;
  productType: string;
  vehicleId?: number | null;
  stockBalanceId?: number | null;
  conditionId?: number | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export type DocQuotationItem = DocQuotationItemRecord;

export interface CreateQuotationInputRecord {
  quotation_code: string;
  quotation_date: string;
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
  goods_value: number;
  vat_amount: number;
  grand_total: number;
  items: CreateQuotationItemInput[];
  actor: string;
}

export type CreateQuotationInput = CreateQuotationInputRecord;

export interface CreateQuotationItemInputRecord {
  line_no: number;
  product_type: string;
  vehicle_id?: number;
  stock_balance_id?: number;
  condition_id?: number;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export type CreateQuotationItemInput = CreateQuotationItemInputRecord;


export type DocQuotationCreatePayload = CreateQuotationInput;
export interface DocQuotationUpdateStatusPayload {
  status: string;
  remark?: string;
}
