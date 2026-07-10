export interface ThGeographyItemRecord {
  geographies_id: number;
  geographies_name: string;
}

export type ThGeographyItem = ThGeographyItemRecord;

export interface ThProvinceItemRecord {
  provinces_id: number;
  name_th: string;
  name_en: string;
  geography_id: number;
}

export type ThProvinceItem = ThProvinceItemRecord;

export interface ThAmphureItemRecord {
  amphures_id: number;
  name_th: string;
  name_en: string;
  province_id: number;
}

export type ThAmphureItem = ThAmphureItemRecord;

export interface ThDistrictItemRecord {
  districts_id: number;
  zip_code: string;
  name_th: string;
  name_en: string;
  amphure_id: number;
}

export type ThDistrictItem = ThDistrictItemRecord;

export interface ThTambonItemRecord {
  tambon_code: string;
  tambon_name: string;
  amphur_code: string;
  amphur_name: string;
  province_code: string;
  province_name: string;
  zip_code: string;
}

export type ThTambonItem = ThTambonItemRecord;

export interface ThProvincesQuery {
  geography_id?: number;
}

export interface ThAmphuresQuery {
  province_id?: number;
}

export interface ThDistrictsQuery {
  amphure_id?: number;
}

export interface ThTambonsQuery {
  province_id?: number;
  amphure_id?: number;
  q?: string;
}

export interface ThGeographyItemResponse {
  geographies_id: number;
  geographies_name: string;
}

export interface ThProvinceItemResponse {
  provinces_id: number;
  name_th: string;
  name_en: string;
  geography_id: number;
}

export interface ThAmphureItemResponse {
  amphures_id: number;
  name_th: string;
  name_en: string;
  province_id: number;
}

export interface ThDistrictItemResponse {
  districts_id: number;
  zip_code: string;
  name_th: string;
  name_en: string;
  amphure_id: number;
}

export interface ThTambonItemResponse {
  tambon_code: string;
  tambon_name: string;
  amphur_code: string;
  amphur_name: string;
  province_code: string;
  province_name: string;
  zip_code: string;
}


export type ThProvince = ThProvinceItemRecord;
export type ThTambon = ThTambonItemRecord;

export type ThGeography = ThGeographyItemRecord;
export type ThAmphure = ThAmphureItemRecord;
export type ThDistrict = ThDistrictItemRecord;
