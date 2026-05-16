export interface MgmtUser {
  ukh_id: number;
  acc_user: string;
  acc_fname: string;
  acc_lname: string;
  nickname?: string;
  roles: string[];
  dep_id?: number;
  department?: string;
  department_key?: string;
  department_group?: string;
}

export interface UserEffectivePermission {
  menu_code: string;
  menu_name: string;
  can_view: boolean;
  can_create: boolean;
  can_update: boolean;
  can_cancel: boolean;
  can_export: boolean;
  can_print: boolean;
}

export interface UserMenuVisibilityItem {
  menu_id: number;
  menu_code: string;
  menu_name: string;
  permission_id?: number;
  has_role_view: boolean;
  has_direct_view: boolean;
  can_view: boolean;
}

export interface UserMenuActionPermissionItem {
  menu_id: number;
  menu_code: string;
  menu_name: string;
  action_code: string;
  permission_id: number;
  has_role_permission: boolean;
  has_direct_permission: boolean;
  is_allowed: boolean;
}

export interface PermissionCatalogItem {
  permission_id: number;
  permission_code: string;
  permission_name?: string;
}

export interface AcRole {
  role_id: number;
  role_code: string;
  role_name: string;
  is_active: boolean;
}

export interface AcDepartment {
  department_id: number;
  department_code?: string;
  department_name: string;
}

export interface AcRoleTemplate {
  role_template_id: number;
  department_id: number;
  template_name: string;
}

interface RolePermissionItem {
  permission_id: number;
  permission_code: string;
  is_allow: boolean;
}

interface RoleMenuPermissionItem {
  menu_id: number;
  menu_code: string;
  menu_name: string;
  permissions: RolePermissionItem[];
}

export interface RolePermissionDetail {
  role_id: number;
  role_code: string;
  menus: RoleMenuPermissionItem[];
}

export interface RoleTemplatePermissionDetail {
  role_template_id: number;
  department_id?: number;
  template_name: string;
  menus: RoleMenuPermissionItem[];
}
