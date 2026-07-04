// RegionAPI: Type definitions
// File: og\og_branch\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgBranchRecord {
  og_branch_id: number;
  og_branch_name: string;
  og_branch_code: string;
  og_branch_status: boolean;
  og_branch_province_id: number;
  created_at?: string;
  updated_at?: string;
}

export interface OgBranchListParams {
  search?: string;
  province_id?: number;
  branch_status?: boolean;
}

export interface CreateOgBranchRequest {
  og_branch_name: string;
  og_branch_code: string;
  og_branch_status: boolean;
  og_branch_province_id: number;
}

export interface UpdateOgBranchRequest {
  og_branch_name?: string;
  og_branch_code?: string;
  og_branch_status?: boolean;
  og_branch_province_id?: number;
}

/** Legacy UI shape used across setup + stock/sales modules */
export interface BranchItem {
  id: number;
  branch_code: string;
  branch_name: string;
  is_active: boolean;
  og_branch_id?: number;
  og_branch_code?: string;
  og_branch_name?: string;
}

export interface BranchFormData {
  branch_code?: string;
  branch_name?: string;
  is_active?: boolean;
}
