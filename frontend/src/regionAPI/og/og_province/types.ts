// RegionAPI: Type definitions
// File: og\og_province\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgProvinceRecord {
  province_id: number;
  province_name: string;
}

export interface OgProvinceListParams {
  db?: 'intranet';
  table?: 'province';
  wherework_id?: number;
  zone_id?: number;
}
