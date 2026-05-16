export interface ProvinceItem {
  province_id: number;
  id: number;
  province_code: string;
  province_name: string;
  is_active?: boolean;
}

export interface ProvinceFormData {
  province_code: string;
  province_name: string;
  is_active: boolean;
}