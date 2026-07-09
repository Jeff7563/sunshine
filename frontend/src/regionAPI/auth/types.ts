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
