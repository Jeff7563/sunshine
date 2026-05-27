// RegionAPI: Type definitions
// File: og\og_branch\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgBranchRecord {
  branch_id: number;
  wherework_id: number | null;
  wherework_name: string;
  branch_name: string;
  branch_code: string;
  branch_status: number | null;
  zone_id: number | null;
  zone_name: string;
  province_id: number | null;
  province_name: string;
}

export interface OgBranchListParams {
  db?: 'intranet';
  table?: 'branch';
  branch_id?: number;
  wherework_id?: number;
  zone_id?: number;
  province_id?: number;
  branch_status?: number;
}
