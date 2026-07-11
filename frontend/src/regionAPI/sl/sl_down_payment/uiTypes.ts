export type DownPaymentSetupCategory = 'event' | 'promotion';

export interface DownPaymentItem {
  id: number;
  down_payment_id: number;
  brand_id: number;
  brand_name?: string;
  model_id: number;
  model_name?: string;
  min_down_payment: number;
  setup_category: DownPaymentSetupCategory;
  setup_category_th?: string;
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
  setup_category: DownPaymentSetupCategory;
  condition_type: 'brand_new' | 'used';
  remark: string;
  is_active: boolean;
}

export const DOWN_PAYMENT_INITIAL_FORM: DownPaymentFormData = {
  brand_id: 0,
  model_id: 0,
  min_down_payment: '',
  setup_category: 'event',
  condition_type: 'brand_new',
  remark: '',
  is_active: true,
};
