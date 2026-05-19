export interface SubDistrictItem {
  sub_district_id: number;
  id: number;
  province_code: string;
  province_name?: string;
  district_code: string;
  district_name?: string;
  sub_district_code: string;
  sub_district_name: string;
  postal_code?: string;
  is_active?: boolean;
}

export interface SubDistrictFormData {
  province_code: string;
  province_name?: string;
  district_code: string;
  district_name?: string;
  sub_district_code: string;
  sub_district_name: string;
  postal_code: string;
  is_active: boolean;
}