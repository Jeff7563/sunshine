export interface DistrictItem {
  district_id: number;
  id: number;
  province_code: string;
  province_name?: string;
  district_code: string;
  district_name: string;
  is_active?: boolean;
}

export interface DistrictFormData {
  province_code: string;
  province_name?: string;
  district_code: string;
  district_name: string;
  is_active: boolean;
}