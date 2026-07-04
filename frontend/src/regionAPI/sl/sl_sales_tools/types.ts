export interface WholesaleCostAdjustmentItem {
  id: number;
  branch_id: number;
  branch_name?: string;
  contract_date: string;
  approval_number?: string;
  contract_number: string;
  customer_id: string;
  customer_name?: string;
  vat_type: 'include' | 'exclude';
  vat_rate: number;
  payment_method?: string;
  credit_term_days: number;
  due_date: string;
  salesperson_id?: string;
  salesperson_name?: string;
  sales_commission: number;
  vehicle_release_no?: string;
  vehicle_release_date?: string;
  is_active?: boolean;
  isActive?: boolean;
}

export interface WholesaleCostAdjustmentFormData {
  branch_id: number;
  contract_date: string;
  approval_number: string;
  contract_number: string;
  customer_id: string;
  customer_name: string;
  customer_first_name: string;
  customer_last_name: string;
  vat_type: 'include' | 'exclude';
  vat_rate: number;
  payment_method: string;
  credit_term_days: number | '';
  due_date: string;
  salesperson_id: string;
  salesperson_name: string;
  sales_commission: number | '';
  vehicle_release_no: string;
  vehicle_release_date: string;
}

export const WHOLESALE_COST_ADJUSTMENT_INITIAL_FORM: WholesaleCostAdjustmentFormData = {
  branch_id: 0,
  contract_date: '',
  approval_number: '',
  contract_number: '',
  customer_id: '',
  customer_name: '',
  customer_first_name: '',
  customer_last_name: '',
  vat_type: 'include',
  vat_rate: 7,
  payment_method: '',
  credit_term_days: 0,
  due_date: '',
  salesperson_id: '',
  salesperson_name: '',
  sales_commission: 0,
  vehicle_release_no: '',
  vehicle_release_date: '',
};

export interface VehicleItem {
  id: number;
  chassis_number: string;
  selling_price: number | '';
  cost_before_vat: number | '';
  brand_id: string;
  brand_name: string;
  model_id: string;
  model_name: string;
  cc_id: string;
  cc_name: string;
  style_id: string;
  style_name: string;
  color_id: string;
  color_name: string;
  engine_number: string;
  condition: 'N' | 'O';
  branch_id: string;
  branch_name: string;
  invoice_ref_no: string;
  ref_no: string;
  key_number: string;
}

export interface InvoiceFormData {
  tax_invoice_no: string;
  tax_invoice_date: string;
  posted_date: string;
  total_selling_price: number | '';
  amount_paid: number | '';
  product_value: number | '';
  vat_amount: number | '';
}

export const INITIAL_VEHICLE_ITEM: Omit<VehicleItem, 'id'> = {
  chassis_number: '',
  selling_price: '',
  cost_before_vat: '',
  brand_id: '',
  brand_name: '',
  model_id: '',
  model_name: '',
  cc_id: '',
  cc_name: '',
  style_id: '',
  style_name: '',
  color_id: '',
  color_name: '',
  engine_number: '',
  condition: 'N',
  branch_id: '',
  branch_name: '',
  invoice_ref_no: '',
  ref_no: '',
  key_number: '',
};

export const INITIAL_INVOICE_FORM: InvoiceFormData = {
  tax_invoice_no: '',
  tax_invoice_date: '',
  posted_date: '',
  total_selling_price: '',
  amount_paid: '',
  product_value: '',
  vat_amount: '',
};

export interface ContractInquiryRecord {
  id: number;
  branch_id: number;
  branch_name: string;
  contract_number: string;
  contract_date: string;
  approval_number: string;
  customer_id: string;
  customer_first_name: string;
  customer_last_name: string;
  license_plate: string;
  chassis_number: string;
  vat_type: 'include' | 'exclude';
  vat_rate: number;
  payment_method: string;
  credit_term_days: number;
  due_date: string;
  salesperson_id: string;
  salesperson_name: string;
  sales_commission: number;
  vehicle_release_no: string;
  vehicle_release_date: string;
  vehicles: VehicleItem[];
}

export interface DawnpayFormData {
  contract_number: string;
}

export interface DawnpayContract {
  contract_number: string;
  customer_code: string;
  customer_name: string;
  customer_surname: string;
  chassis_number: string;
  booking_number: string;
  registration_number: string;
}

export interface DawnpayProcessResponse {
  success: boolean;
  message?: string;
}
