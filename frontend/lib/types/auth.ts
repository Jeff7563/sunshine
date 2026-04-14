// User/Account interfaces จาก backend
export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  status: string;
  duty: string;
  tel: string;
  email: string;
  group_com_id: number;
  branch_id: number;
  position_id: number;
  dep_id: number;
  ukh_id: number;
  id_card: string;
  sex: string;
  pre_name: number;
  nick_name: string;
  line: string;
  facebook: string;
  pic_show_name: string;
  pic_path: string;
  address: string;
  address_now: string;
  acc_start: string;
  acc_end: string;
  on_off: string;
  off_status: string;
  pdpa: number;
  signature: string;
  bank_id: string;
  bank_name: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  message?: string;
  user?: User;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Menu Permission interface
export interface MenuPermission {
  menu_id: number;
  menu_code: string;
  menu_name: string;
  menu_path: string;
  menu_icon: string;
  parent_id: number | null;
  order_num: number;
  can_view: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
  can_export: boolean;
  can_print: boolean;
  can_approve: boolean;
  is_override: boolean;
}

export interface Menu {
  id: number;
  code: string;
  name: string;
  path: string;
  icon: string;
  parent_id: number | null;
  order_num: number;
  is_active: boolean;
  description: string;
}

export interface Role {
  id: number;
  code: string;
  name: string;
  description: string;
  is_active: boolean;
  level: number;
}

export interface MenuResponse {
  menus: MenuPermission[];
  total: number;
}
