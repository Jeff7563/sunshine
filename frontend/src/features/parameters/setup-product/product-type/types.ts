export interface ProductTypeItem {
  id: number;
  code: string;
  name: string;
  note?: string;
  isActive?: boolean;
}

export interface ProductTypeFormData {
  code: string;
  name: string;
  note: string;
  isActive: boolean;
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

