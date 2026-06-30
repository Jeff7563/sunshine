export interface SlDownPaymentRecord {
  id: number;
  brand_id: number;
  model_id: number;
  min_down_payment: number;
  setup_category?: string;
  condition_type: string;
  remark?: string;
  is_active: boolean;
}

export interface SlDownPaymentUpsertPayload {
  id?: number;
  brand_id: number;
  model_id: number;
  min_down_payment: number;
  setup_category?: string;
  condition_type: string;
  remark?: string;
  is_active?: boolean;
}
