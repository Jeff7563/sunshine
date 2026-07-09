export interface OgProvinceRecord {
  province_id: number;
  province_name: string;
}

export type OgProvince = OgProvinceRecord;

export interface OgProvinceListQuery {
  db?: string;
  table?: string;
  wherework_id?: number;
  zone_id?: number;
}

export interface OgProvinceResponse {
  province_id: number;
  province_name: string;
}


export type OgProvinceListParams = OgProvinceListQuery;
