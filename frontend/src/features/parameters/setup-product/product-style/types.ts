export interface StyleItem {
  id: number;
  brand: string;
  model: string;
  styleName: string;
  stylePreviewUrl?: string;
  backgroundPreviewUrl?: string;
  details?: string;
  note?: string;
  isActive?: boolean;
}

export interface StyleFormData {
  brand: string;
  model: string;
  styleName: string;
  details: string;
  note: string;
  stylePreviewUrl: string;
  backgroundPreviewUrl: string;
  isActive: boolean;
}

export interface StyleApiResponse {
  design_id: number;
  brand_id: number;
  model_id: number;
  description?: string;
  is_active: boolean;
  brand?: {
    brand_name?: string;
  };
  model?: {
    model_name?: string;
  };
}

export interface StyleApiPayload {
  brand_id: number;
  model_id: number;
  description: string;
  is_active: boolean;
}
