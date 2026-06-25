// RegionAPI: Type definitions for System Users
// File: ac/users/types.ts

export interface SystemUser {
  user_id: number;
  username: string;
  first_name?: string | null;
  last_name?: string | null;
  is_active: boolean;
  dep_id?: number | null;
  department_key?: string | null;
  branch_id?: number | null;
  branch_name?: string | null;
  web_ids?: number[] | null;
  role_codes?: string | null;
  role_names?: string | null;
  role_ids?: number[] | null;
  company_os_ids?: number[] | null;
  company_name?: string | null;
}

export interface AssignUserRolesRequest {
  user_id: number;
  role_ids: number[];
}

export interface UpdateUserRolesRequest {
  role_codes: string[];
}

export interface AssignUserCompaniesRequest {
  user_id: number;
  company_os_ids: number[];
}

export interface AssignUserBranchesRequest {
  user_id: number;
  branch_ids: number[];
}
