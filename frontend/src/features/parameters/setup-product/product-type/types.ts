export interface ProductTypeItem {
  id: number;
  category_id: number;
  category_name: string;
  remark?: string;
  is_active: boolean;
  
}

export interface ProductTypeFormData {
  category_name: string;
  remark: string;
  is_active: boolean;
}

export interface ProductTypeApiResponse {
  category_id: number;
  category_name: string;
  remark?: string;
  is_active: boolean;
}

export interface ProductTypeApiPayload {
  category_name: string;
  remark: string;
  is_active: boolean;
}

