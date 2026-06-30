export interface CostVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model_desc: string;
  variant: string;
  product_type: string;
  color: string;
  cc: number;
  quantity: number;
  cost_price: number;
  sell_price_vat: number;
  registration_date?: string;
  manufacture_year?: number;
}

export interface StockCostItem {
  id: number;
  cost_code: string;
  receive_ref_no: string;
  record_date: string;
  branch_id: number;
  branch_name: string;
  supplier_id: string;
  creditor_name: string;
  receiver_id: string;
  delivery_no: string;
  delivery_date: string;
  payment_type: 1 | 2;
  credit_days: number;
  due_date: string;
  tax_invoice_no: string;
  tax_invoice_date: string;
  tax_received_date: string;
  vehicles: CostVehicleItem[];
  amount_before_tax: number;
  vat_rate: number;
  vat_amount: number;
  total_amount_inc_tax: number;
  status: 'recorded' | 'pending' | 'cancelled';
  note: string;
  cost_type?: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
  invoice_issuer_name?: string;
}

export interface StockCostFormData {
  cost_code: string;
  receive_ref_no: string;
  record_date: string;
  branch_id: number;
  supplier_id: string;
  creditor_name: string;
  receiver_id: string;
  delivery_no: string;
  delivery_date: string;
  payment_type: 1 | 2;
  credit_days: number;
  due_date: string;
  tax_invoice_no: string;
  tax_invoice_date: string;
  tax_received_date: string;
  vat_rate: number;
  status: 'recorded' | 'pending' | 'cancelled';
  note: string;
  amount_before_tax: number;
  vat_amount: number;
  total_amount_inc_tax: number;
  cost_type?: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
  invoice_issuer_name?: string;
}

export interface CostVehicleFormData {
  chassis_no: string;
  engine_no: string;
  brand: string;
  model_desc: string;
  variant: string;
  product_type: string;
  color: string;
  cc: number;
  quantity: number;
  cost_price: number;
  sell_price_vat: number;
  registration_date?: string;
  manufacture_year?: number;
}

export interface PurchaseTaxReportFilter {
  branch_id: number;
  creditor_code: string;
  date_from: string;
  date_to: string;
  sort_by: 'tax_invoice_date' | 'tax_receive_date' | 'creditor_code' | 'tax_invoice_no';
  tax_type: 'normal' | 'additional' | 'all';
  report_type: 'all' | 'creditor_other' | 'vehicle' | 'debit_note' | 'clearance';
  autoExport?: boolean;
}
