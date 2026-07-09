// RegionAPI: Type definitions
// File: auth\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface LoginCredentials {
  username: string;
  password: string;
  company_os_id?: number;
}

export interface UserCompanyDto {
  company_os_id: number;
  company_os_name: string;
  company_name?: string;
  company_color?: string | null;
  company_logo?: string | null;
  company_login_image?: string | null;
  font_family?: string | null;
  font_size?: string | null;
  font_weight?: string | null;
  company_favicon?: string | null;
  copyright_text?: string | null;
  company_text_color?: string | null;
}

export interface UserModule {
  id: number;
  group_id?: number | null;
  group_name?: string;
  name: string;
  code: string;
  path: string;
  icon: string;
  order_num: number;
  parent_id: number | null;
  module_level: number;
  show_in_navbar: boolean;
  is_active: boolean;
  permissions: {
    view: boolean;
    create: boolean;
    update: boolean;
    cancel: boolean;
    export: boolean;
    print: boolean;
  };
  children?: UserModule[];
}

export interface AccessibleMenuItem {
  menu_code: string;
  menu_name: string;
  route_path?: string | null;
  permissions: string[];
  parent_menu_code?: string | null;
  module_name?: string | null;
  sort_order?: number | null;
  icon?: string | null;
}

export interface Account {
  acc_id?: number | null;
  ukh_id?: number | null;
  dep_id?: number | null;
  company_os_id?: number | null;
  acc_user?: string | null;
  acc_fname?: string | null;
  acc_lname?: string | null;
  nickname?: string | null;
  department?: string | null;
  department_key?: string | null;
  department_group?: string | null;
  dep_key?: string | null;
  role_codes?: string[];
  role?: string;
  acc_status?: string;
  acc_duty?: string;
  acc_tel?: string;
  email?: string;
  group_com_id_acc?: number;
  branch_id?: number;
  branch_code?: string;
  branch_name?: string;
  position_id?: number;
  id_card?: string;
  acc_sex?: string;
  pre_name_acc?: number;
  nick_name_acc?: string;
  acc_line?: string;
  acc_facebook?: string;
  acc_pic_show_name?: string;
  acc_pic_path?: string;
  acc_address?: string;
  acc_address_now?: string;
  acc_start?: string;
  acc_end?: string;
  on_off?: string;
  off_status?: string;
  pdpa_acc?: number;
  signature_acc?: string;
  bank_id?: string;
  bank_name?: string;
  update_pass_date?: string;
  display_name?: string;
  companies?: UserCompanyDto[];
}

export interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  data?: T;
  message?: string | null;
  error?: string;
}

export interface LoginPayload {
  token?: string;
  uiukhtoken?: string;
  intratoken?: string | null;
  expires_in?: number | null;
  role_codes?: string[];
  modules?: UserModule[];
  user?: {
    user_id: number;
    username: string;
    first_name?: string | null;
    last_name?: string | null;
    branch_id?: number | null;
    branch_name?: string | null;
    companies?: UserCompanyDto[];
  };
}

export interface AccessibleMenusPayload {
  ukh_id: number;
  role_codes: string[];
  menus: AccessibleMenuItem[];
}

export interface AccessibleSession {
  modules: UserModule[];
  roleCodes: string[];
}

export interface BackendProfileResponse {
  acc_id?: number | null;
  ukh_id?: number | null;
  dep_id?: number | null;
  company_os_id?: number | null;
  branch_id?: number | null;
  branch_code?: string | null;
  branch_name?: string | null;
  acc_user?: string | null;
  acc_fname?: string | null;
  acc_lname?: string | null;
  nickname?: string | null;
  department?: string | null;
  department_key?: string | null;
  department_group?: string | null;
  role_codes?: string[];
  modules?: UserModule[];
}

export interface BackendAccessibleMenusPayload {
  ukh_id?: number;
  role_codes?: string[];
  menus?: AccessibleMenuItem[];
}

export interface AuthSession {
  token: string;
  account: Account | null;
  modules: UserModule[];
  roleCodes: string[];
}

export interface LoginUpsertPayload {
  accuser: string;
  accpass: string;
  company_os_id?: number;
}

export type LoginRequest = LoginUpsertPayload;

export interface UserCompanyDtoRecord {
  company_os_id: number;
  company_os_name: string;
  company_color?: string;
  company_logo?: string;
  company_login_image?: string;
  font_family?: string;
  font_size?: string;
  font_weight?: string;
  company_favicon?: string;
  copyright_text?: string;
  company_text_color?: string;
}

export type UserCompanyDto = UserCompanyDtoRecord;

export interface UserInfoRecord {
  user_id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  dep_id?: number;
  branch_id?: number;
  branch_name?: string;
  companies: UserCompanyDto[];
}

export type UserInfo = UserInfoRecord;

export interface UserCompaniesQuery {
  username: string;
}

export interface LoginResponse {
  token: string;
  uiukhtoken: string;
  intratoken?: string;
  expires_in?: number;
  user: UserInfo;
}

export interface ProfileResponse {
  acc_id?: number;
  ukh_id?: number;
  dep_id?: number;
  branch_id?: number;
  branch_code?: string;
  branch_name?: string;
  acc_user?: string;
  acc_fname?: string;
  acc_lname?: string;
  nickname?: string;
  department?: string;
  department_key?: string;
  department_group?: string;
  current_company?: UserCompanyDto;
}

export interface AccessibleMenuItemRecord {
  menu_code: string;
  menu_name: string;
  route_path?: string;
  permissions: string[];
  parent_menu_code?: string;
  module_name?: string;
  sort_order?: number;
  icon?: string;
}

export type AccessibleMenuItem = AccessibleMenuItemRecord;

export interface AccessibleMenusResponse {
  ukh_id?: number;
  role_codes: string[];
  menus: AccessibleMenuItem[];
}

export interface AuthAccountRecord {
  ukh_id?: number;
  dep_id?: number;
  branch_id?: number;
  branch_code?: string;
  branch_name?: string;
  dep_key?: string;
  department_name?: string;
  group_name?: string;
  acc_user: string;
  acc_fname?: string;
  acc_lname?: string;
  nickname?: string;
  password: string;
}

export type AuthAccount = AuthAccountRecord;


export type Account = any;
export type UserModule = any;
export type RbacPermissionTemplate = any;
