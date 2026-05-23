export interface BrandItem {
  id: number;
  brand_id: number;
  brand_name: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface BrandFormData {
  brand_name: string;
  remark: string;
  is_active: boolean;
}

export interface BrandApiResponse {
  brand_id: number;
  brand_name: string;
  remark?: string;
  is_active: boolean;
}

export interface BrandApiPayload {
  name: string;
  code?: string;
  remark: string;
  is_active: boolean;
}
