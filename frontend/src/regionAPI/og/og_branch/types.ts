export interface OgBranchRecord {
  og_branch_id: number;
  og_branch_name: string;
  og_branch_code: string;
  og_branch_status: boolean;
  og_branch_province_id: number;
  created_at?: string;
  updated_at?: string;
}

export type OgBranch = OgBranchRecord;

export interface OgBranchListQuery {
  search?: string;
  province_id?: number;
  branch_status?: boolean;
}

export interface OgBranchResponse {
  og_branch_id: number;
  og_branch_name: string;
  og_branch_code: string;
  og_branch_status: boolean;
  og_branch_province_id: number;
  created_at: string;
  updated_at: string;
}

export interface CreateOgBranchUpsertPayload {
  og_branch_name: string;
  og_branch_code: string;
  og_branch_status: boolean;
  og_branch_province_id: number;
}

export type CreateOgBranchRequest = CreateOgBranchUpsertPayload;

export interface UpdateOgBranchUpsertPayload {
  og_branch_name?: string;
  og_branch_code?: string;
  og_branch_status?: boolean;
  og_branch_province_id?: number;
}

export type UpdateOgBranchRequest = UpdateOgBranchUpsertPayload;


export type OgBranchListParams = OgBranchListQuery;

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
