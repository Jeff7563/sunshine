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
  is_active: boolean;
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
  is_active: true,
};