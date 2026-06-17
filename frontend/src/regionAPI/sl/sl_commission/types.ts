export interface SlCommissionRecord {
  id: number;
  brand_id: number;
  model_id: number;
  commission_amount: number;
  remark?: string;
  is_active: boolean;
}

export interface SlCommissionUpsertPayload {
  id?: number;
  brand_id: number;
  model_id: number;
  commission_amount: number;
  remark?: string;
  is_active?: boolean;
}
