export interface SlCommissionRecord {
  id: number;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  commission_amount: number;
  remark?: string;
  is_active: boolean;
}

export type SlCommission = SlCommissionRecord;

export interface SlCommissionUpsertPayload {
  pd_product_brand_id: number;
  pd_product_model_id: number;
  commission_amount: number;
  remark?: string;
  is_active?: boolean;
}

export type SlCommissionRequest = SlCommissionUpsertPayload;

export interface SlCommissionResponse {
  id: number;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  commission_amount: number;
  remark?: string;
  is_active: boolean;
}

