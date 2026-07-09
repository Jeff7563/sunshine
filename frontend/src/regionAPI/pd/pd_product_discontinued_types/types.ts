export interface ProductDiscontinuedTypeRecord {
  pd_product_discontinued_type_id: number;
  pd_product_discontinued_type_code: number;
  pd_product_discontinued_type_name: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ProductDiscontinuedType = ProductDiscontinuedTypeRecord;

export interface ProductDiscontinuedTypeUpsertPayload {
  pd_product_discontinued_type_code: number;
  pd_product_discontinued_type_name: string;
  is_active?: boolean;
}

export type ProductDiscontinuedTypeRequest = ProductDiscontinuedTypeUpsertPayload;

export interface ProductDiscontinuedTypeResponse {
  pd_product_discontinued_type_id: number;
  pd_product_discontinued_type_code: number;
  pd_product_discontinued_type_name: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}


