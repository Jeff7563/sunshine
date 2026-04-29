export interface ModelItem {
  id: number;
  modelCode: string;
  modelName: string;
  brand: string;
  note?: string;
  isActive?: boolean;
  parentModel?: ModelItem | null;
}

export interface ModelFormData {
  modelCode: string;
  modelName: string;
  brand: string;
  note: string;
  isActive: boolean;
  parentModel?: ModelItem | null;
}

export interface ModelApiResponse {
  model_id: number;
  model_name: string;
  brand_id: number;
  model_year?: number;
  remark?: string;
  is_active: boolean;
  brand?: {
    brand_id?: number;
    brand_name?: string;
    brand_code?: string;
  };
}

export interface ModelApiPayload {
  model_name: string;
  brand_id: number;
  model_year: number;
  remark: string;
  is_active: boolean;
}
