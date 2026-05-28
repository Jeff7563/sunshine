// RegionAPI: Type definitions
// File: og\og_zone\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgZoneRecord {
  zone_id: number;
  zone_name: string;
}

export interface OgZoneListParams {
  db?: 'intranet';
  table?: 'zone';
  wherework_id?: number;
}
