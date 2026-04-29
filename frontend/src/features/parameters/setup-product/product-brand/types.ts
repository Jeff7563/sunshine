export interface BrandItem {
  id: number;
  brandCode: string;
  brandName: string;
  note?: string;
  isActive?: boolean;
}

export interface BrandFormData {
  brandCode: string;
  brandName: string;
  note: string;
  isActive: boolean;
}

export interface BrandApiResponse {
  brand_id: number;
  category_id: number;
  brand_code: string;
  brand_name: string;
  is_active: boolean;
}

export interface BrandApiPayload {
  category_id: number;
  brand_code: string;
  brand_name: string;
  is_active: boolean;
}
