export interface PdProductStyleItemRecord {
  pd_product_style_id: number;
  pd_product_style_name: string;
  remark?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export type PdProductStyleItem = PdProductStyleItemRecord;

export interface ProductStyleUpsertPayload {
  style_name: string;
  remark?: string;
  is_active?: boolean;
}

export type ProductStyleRequest = ProductStyleUpsertPayload;

export interface ProductStyleResponse {
  pd_product_style_id: number;
  pd_product_style_name: string;
  remark?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}


