export interface DocQuotationRecord {
  quotation_id: number;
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
  company_os_id?: number;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export type DocQuotation = DocQuotationRecord;

export interface DocQuotationItemRecord {
  item_id: number;
  quotation_id: number;
  line_no: number;
  product_type: string;
  vehicle_id?: number;
  stock_balance_id?: number;
  condition_id?: number;
  quantity: number;
  unit_price: number;
  total_price: number;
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
