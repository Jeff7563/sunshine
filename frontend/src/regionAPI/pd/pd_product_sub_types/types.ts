export interface ProductSubTypeRecord {
  pd_product_sub_type_id: number;
  pd_product_sub_type_code: string;
  pd_product_sub_type_name: string;
  pd_product_type_id?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ProductSubType = ProductSubTypeRecord;

export interface ProductSubTypeUpsertPayload {
  pd_product_sub_type_code: string;
  pd_product_sub_type_name: string;
  pd_product_type_id?: number;
  is_active?: boolean;
}

export type ProductSubTypeRequest = ProductSubTypeUpsertPayload;

export interface ProductSubTypeResponse {
  pd_product_sub_type_id: number;
  pd_product_sub_type_code: string;
  pd_product_sub_type_name: string;
  pd_product_type_id?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}


