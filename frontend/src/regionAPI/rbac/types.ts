// RegionAPI: Type definitions
// File: rbac\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface RbacRole {
  role_id: number;
  role_code: string;
  role_name: string;
  description?: string | null;
  is_active: boolean;
}

export interface RbacModule {
  module_id: number;
  module_code: string;
  module_name: string;
  icon?: string | null;
  sort_order?: number | null;
  description?: string | null;
  is_active?: boolean | null;
}

export interface RbacResource {
  resource_id: number;
  module_id: number;
  parent_resource_id?: number | null;
  resource_code: string;
  resource_name: string;
  resource_type: string;
  route_path?: string | null;
  icon?: string | null;
  sort_order?: number | null;
  description?: string | null;
  is_active?: boolean | null;
}

export interface RbacAction {
  action_id: number;
  action_code: string;
  action_name: string;
  description?: string | null;
  is_active: boolean;
}

export interface RbacPermission {
  permission_id: number;
  resource_id: number;
  action_id: number;
  description?: string | null;
  is_active: boolean;
  resource_code?: string | null;
  action_code?: string | null;
}

export interface RbacMatrixGrant {
  resource_id: number;
  action_id: number;
}

export interface RbacSaveMatrixRequest {
  role_id: number;
  grants: RbacMatrixGrant[];
}

export interface RbacUserPermissionModel {
  user_id: number;
  resource_id: number;
  action_id: number;
  is_active: boolean;
}

export interface RbacBulkUserPermissionsRequest {
  permissions: RbacUserPermissionModel[];
}

export interface RbacAssignRolePermissionsRequest {
  role_id: number;
  permission_ids: number[];
}

export interface RbacAssignMenuPermissionsRequest {
  menu_id: number;
  role_ids: number[];
}

export interface RbacAssignUserRolesRequest {
  user_id: number;
  role_ids: number[];
}

export interface RbacUpdateUserRolesRequest {
  role_codes: string[];
}

export interface RbacAssignUserCompaniesRequest {
  user_id: number;
  company_os_ids: number[];
}

export interface RbacUser {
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

// Actions
export interface RbacCreateActionRequest {
  action_code: string;
  action_name: string;
  description?: string;
  is_active?: boolean;
}

export interface RbacUpdateActionRequest {
  action_code: string;
  action_name: string;
  description?: string;
  is_active?: boolean;
}

export interface RbacPermissionTemplate {
  template_id: number;
  template_name: string;
  company_os_id: number;
  dep_id?: number | null;
  department_key?: string | null;
  is_active: boolean;
}

export interface RbacCreateTemplateRequest {
  template_name: string;
  company_os_id: number;
  dep_id?: number | null;
  department_key?: string | null;
}

export interface RbacUpdateTemplateRequest {
  template_name?: string;
  company_os_id?: number;
  dep_id?: number | null;
  department_key?: string | null;
  is_active?: boolean;
}

export interface RbacTemplatePermissionModel {
  template_id: number;
  resource_id: number;
  action_id: number;
  is_active: boolean;
}

export interface RbacBulkTemplatePermissionsRequest {
  template_id: number;
  permissions: RbacTemplatePermissionModel[];
}
