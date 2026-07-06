export interface ProductModelItem {
  model_id: number;
  model_name: string;
  secondary_model_name?: string;
  brand_id: number;
  brand_name?: string;
  remark?: string;
  model_year?: number;
  isActive?: boolean;
  is_active?: boolean;
}

export interface ProductModelFormData {
  product_type_id?: number | null;
  model_name: string;
  secondary_model_name: string;
  brand_id: number;
  remark: string;
  model_year: number;
  is_active: boolean;
}

export interface SubModelItem {
  sub_model_id: number;
  sub_model_name: string;
  model_id: number;
  model_name?: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface SubModelFormData {
  product_type_id?: number | null;
  brand_id?: number | null;
  sub_model_name: string;
  model_id: number;
  remark: string;
  is_active: boolean;
}

export type ModelItem = ProductModelItem;
export type ModelFormData = ProductModelFormData;

export interface ModelApiResponse {
  model_id: number;
  model_name: string;
  secondary_model_name?: string;
  brand_id: number;
  model_year?: number;
  remark?: string;
  is_active: boolean;
  brand?: {
    brand_id?: number;
    brand_name?: string;
  };
}

export interface ModelApiPayload {
  model_name: string;
  secondary_model_name: string;
  brand_id: number;
  model_year: number;
  remark: string;
  is_active: boolean;
}
