export interface StyleItem {
  id: number;
  design_id: number;
  brand_name: string;
  model_name: string;
  description?: string;
  is_active: boolean;
}

export interface StyleFormData {
  brand_name: string;
  model_name: string;
  description: string;
  is_active: boolean;
}

export interface StyleApiResponse {
  design_id: number;
  brand_name: string;
  model_name: string;
  description?: string;
  is_active: boolean;
}

export interface StyleApiPayload {
  brand_name: string;
  model_name: string;
  description: string;
  is_active: boolean;
}
