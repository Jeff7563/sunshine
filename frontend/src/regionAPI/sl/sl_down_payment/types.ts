export interface SlDownPaymentRecord {
  id: number;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  min_down_payment: number;
  condition_type: string;
  remark?: string;
  is_active: boolean;
}

export type SlDownPayment = SlDownPaymentRecord;

export interface SlDownPaymentUpsertPayload {
  pd_product_brand_id: number;
  pd_product_model_id: number;
  min_down_payment: number;
  condition_type: string;
  remark?: string;
  is_active?: boolean;
}

export type SlDownPaymentRequest = SlDownPaymentUpsertPayload;

export interface SlDownPaymentResponse {
  id: number;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  min_down_payment: number;
  condition_type: string;
  remark?: string;
  is_active: boolean;
}

