// RegionAPI: Type definitions
// File: rbac\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface RbacRole {
  role_id: number;
  role_code: string;
  role_name: string;
  description?: string | null;
  is_active: boolean;
  /** ใช้ได้ทุกบริษัทโดยไม่ต้องผูก role ซ้ำทีละบริษัท (เช่น ทีมดูแลระบบ) */
  is_global?: boolean;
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
  /** บริษัทที่ต้องการกำหนดสิทธิ์ — ไม่ส่ง = บริษัทที่กำลังทำงานอยู่ */
  company_os_id?: number;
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

export interface RoleRecord {
  ac_roles_id: number;
  company_os_id?: number;
  role_code: string;
  role_name: string;
  description?: string;
  is_active: boolean;
}

export type Role = RoleRecord;

export interface ModuleRecord {
  ac_modules_id: number;
  company_os_id?: number;
  module_code: string;
  module_name: string;
  icon?: string;
  sort_order?: number;
  description?: string;
  is_active?: boolean;
}

export type Module = ModuleRecord;

export interface ResourceRecord {
  ac_resources_id: number;
  ac_modules_id?: number;
  parent_resource_id?: number;
  resource_code: string;
  resource_name: string;
  resource_type: string;
  route_path?: string;
  icon?: string;
  sort_order?: number;
  description?: string;
  is_active?: boolean;
  company_os_id?: number;
}

export type Resource = ResourceRecord;

export interface ActionRecord {
  action_id: number;
  action_code: string;
  action_name: string;
  description?: string;
  is_active: boolean;
}

export type Action = ActionRecord;

export interface PermissionRecord {
  ac_permissions_id: number;
  ac_resources_id: number;
  action_id: number;
  description?: string;
  is_active: boolean;
  resource_code?: string;
  action_code?: string;
}

export type Permission = PermissionRecord;

export interface PermissionTemplateRecord {
  ac_permission_templates_id: number;
  template_name: string;
  company_os_id: number;
  og_department_id?: number;
  department_key?: string;
  is_active: boolean;
}

export type PermissionTemplate = PermissionTemplateRecord;

export interface CreateTemplateUpsertPayload {
  template_name: string;
  company_os_id: number;
  og_department_id?: number;
  department_key?: string;
}

export type CreateTemplateRequest = CreateTemplateUpsertPayload;

export interface UpdateTemplateUpsertPayload {
  template_name?: string;
  company_os_id?: number;
  og_department_id?: number;
  department_key?: string;
  is_active?: boolean;
}

export type UpdateTemplateRequest = UpdateTemplateUpsertPayload;

export interface TemplatePermissionModelRecord {
  ac_permission_templates_id: number;
  ac_resources_id: number;
  action_id: number;
  is_active: boolean;
}

export type TemplatePermissionModel = TemplatePermissionModelRecord;

export interface BulkTemplatePermissionsUpsertPayload {
  ac_permission_templates_id: number;
  permissions: TemplatePermissionModel[];
}

export type BulkTemplatePermissionsRequest = BulkTemplatePermissionsUpsertPayload;

export interface CreateRoleUpsertPayload {
  role_code: string;
  role_name: string;
  description?: string;
  is_active?: boolean;
}

export type CreateRoleRequest = CreateRoleUpsertPayload;

export interface CreateModuleUpsertPayload {
  company_os_id?: number;
  module_code: string;
  module_name: string;
  icon?: string;
  sort_order?: number;
  description?: string;
  is_active?: boolean;
}

export type CreateModuleRequest = CreateModuleUpsertPayload;

export interface CreateResourceUpsertPayload {
  ac_modules_id?: number;
  parent_resource_id?: number;
  resource_code: string;
  resource_name: string;
  resource_type: string;
  route_path?: string;
  icon?: string;
  sort_order?: number;
  description?: string;
  is_active?: boolean;
}

export type CreateResourceRequest = CreateResourceUpsertPayload;

export interface CreateActionUpsertPayload {
  action_code: string;
  action_name: string;
  description?: string;
  is_active?: boolean;
}

export type CreateActionRequest = CreateActionUpsertPayload;

export interface UpdateActionUpsertPayload {
  action_code: string;
  action_name: string;
  description?: string;
  is_active?: boolean;
}

export type UpdateActionRequest = UpdateActionUpsertPayload;

export interface CreatePermissionUpsertPayload {
  ac_resources_id: number;
  action_id: number;
  description?: string;
}

export type CreatePermissionRequest = CreatePermissionUpsertPayload;

export interface MatrixGrantRecord {
  ac_resources_id?: number;
  resource_id?: number;
  action_id: number;
}

export type MatrixGrant = MatrixGrantRecord;

export interface SaveMatrixUpsertPayload {
  ac_roles_id?: number;
  role_id?: number;
  grants: MatrixGrant[];
}

export type SaveMatrixRequest = SaveMatrixUpsertPayload;

export interface MatrixRolePermissionRecord {
  ac_roles_id: number;
  ac_resources_id: number;
  action_id: number;
}

export type MatrixRolePermission = MatrixRolePermissionRecord;

export interface MatrixResponse {
  actions: Action[];
  resources: Resource[];
  role_permissions: MatrixRolePermission[];
}

export interface UserPermissionModelRecord {
  ac_users_id?: number;
  user_id?: number;
  ac_resources_id?: number;
  resource_id?: number;
  action_id: number;
  is_active: boolean;
}

export type UserPermissionModel = UserPermissionModelRecord;

export interface BulkUserPermissionsUpsertPayload {
  /** บริษัทที่ให้สิทธิ์ — ไม่ส่ง = บริษัทที่กำลังทำงานอยู่ */
  company_os_id?: number;
  permissions: UserPermissionModel[];
}

export type BulkUserPermissionsRequest = BulkUserPermissionsUpsertPayload;

export interface ToggleUserStatusUpsertPayload {
  is_active: boolean;
}

export type ToggleUserStatusRequest = ToggleUserStatusUpsertPayload;

export interface AddIntraUserUpsertPayload {
  username: string;
  first_name?: string;
  last_name?: string;
  og_department_id?: number;
  og_branch_id?: number;
  department_name?: string;
  branch_name?: string;
}

export type AddIntraUserRequest = AddIntraUserUpsertPayload;

export interface UpdateUserRolesUpsertPayload {
  role_codes: string[];
  /** บริษัทที่ต้องการกำหนดสิทธิ์ — ไม่ส่ง = บริษัทที่กำลังทำงานอยู่ */
  company_os_id?: number;
}

export type UpdateUserRolesRequest = UpdateUserRolesUpsertPayload;

export interface MenuRecord {
  menu_id: number;
  parent_id?: number;
  parent_menu_code?: string;
  module_name?: string;
  ac_modules_id?: number;
  menu_code: string;
  menu_name: string;
  resource_type?: string;
  route_path?: string;
  icon?: string;
  sort_order: number;
  description?: string;
  is_active: boolean;
  company_os_id?: number;
  role_ids?: number[];
  actions?: string[];
}

export type Menu = MenuRecord;

export interface CreateMenuUpsertPayload {
  ac_modules_id?: number;
  parent_resource_id?: number;
  menu_code: string;
  menu_name: string;
  route_path?: string;
  icon?: string;
  sort_order?: number;
  is_active?: boolean;
  role_ids?: number[];
}

export type CreateMenuRequest = CreateMenuUpsertPayload;

export interface UpdateMenuUpsertPayload {
  ac_modules_id?: number;
  parent_resource_id?: number;
  menu_code: string;
  menu_name: string;
  route_path?: string;
  icon?: string;
  sort_order?: number;
  is_active?: boolean;
}

export type UpdateMenuRequest = UpdateMenuUpsertPayload;

export interface AssignPermissionUpsertPayload {
  ac_roles_id: number;
  permission_ids: number[];
}

export type AssignPermissionRequest = AssignPermissionUpsertPayload;

export interface AssignMenuPermissionUpsertPayload {
  menu_id: number;
  role_ids: number[];
}

export type AssignMenuPermissionRequest = AssignMenuPermissionUpsertPayload;

export interface AssignMenuPermissionsUpsertPayload {
  ac_resources_id?: number;
  menu_id?: number;
  role_ids?: number[];
  permissions?: MenuPermissionAssignment[];
}

export type AssignMenuPermissionsRequest = AssignMenuPermissionsUpsertPayload;

export interface MenuPermissionAssignmentRecord {
  action_id: number;
  is_active: boolean;
}

export type MenuPermissionAssignment = MenuPermissionAssignmentRecord;

export interface UserRecord {
  ac_users_id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  is_active: boolean;
  og_department_id?: number;
  department_key?: string;
  og_branch_id?: number;
  branch_name?: string;
  web_ids?: number[];
  role_codes?: string;
  role_names?: string;
  role_ids?: number[];
  company_os_ids?: number[];
  branch_ids?: number[];
}

export type User = UserRecord;

export interface AssignUserRolesUpsertPayload {
  ac_users_id: number;
  role_ids: number[];
}

export type AssignUserRolesRequest = AssignUserRolesUpsertPayload;

export interface MyMenusResponse {
  menus: Menu[];
  role_codes: string[];
}

export interface AssignUserCompaniesUpsertPayload {
  ac_users_id?: number;
  user_id?: number;
  company_os_ids: number[];
}

export type AssignUserCompaniesRequest = AssignUserCompaniesUpsertPayload;

export interface AssignUserBranchesUpsertPayload {
  ac_users_id: number;
  branch_ids: number[];
}

export type AssignUserBranchesRequest = AssignUserBranchesUpsertPayload;

