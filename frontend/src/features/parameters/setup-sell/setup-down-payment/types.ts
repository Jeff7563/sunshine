export interface DownPaymentItem {
  id: number;
  down_payment_id: number;
  brand_id: number;
  brand_name?: string;
  model_id: number;
  model_name?: string;
  min_down_payment: number;
  condition_type: 'brand_new' | 'used';
  condition_type_th?: string;
  remark?: string;
  is_active: boolean;
  isActive?: boolean;
}

export interface DownPaymentFormData {
  brand_id: number;
  model_id: number;
  min_down_payment: number | '';
  condition_type: 'brand_new' | 'used';
  remark: string;
  is_active: boolean;
}

export const DOWN_PAYMENT_INITIAL_FORM: DownPaymentFormData = {
  brand_id: 0,
  model_id: 0,
  min_down_payment: 0,
  condition_type: 'brand_new',
  remark: '',
  is_active: true,
};