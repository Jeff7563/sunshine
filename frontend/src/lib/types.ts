export interface ErrorResponse {
  error?: string;
}

export interface AuthAccount {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  status: string;
  duty: string;
  tel: string;
  email: string;
}

export interface AuthResponse {
  account: AuthAccount;
}

export interface SessionResponse {
  account: AuthAccount;
  issued_at: string;
  expires_at: string;
}

export interface HealthResponse {
  status: string;
}

export interface MenuPermission {
  id: number;
  user_id: number;
  menu_code: string;
  menu_name: string;
  can_view: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MenusResponse {
  menus: MenuPermission[];
  total: number;
}

export interface AccountRecord {
  acc_id: number;
  acc_user: string;
  acc_fname: string;
  acc_lname: string;
  acc_status: string;
  acc_duty: string;
  acc_tel: string;
  email: string;
  on_off: string;
}

export interface AccountsResponse {
  accounts: AccountRecord[];
  total: number;
}

export interface DashboardData {
  health: HealthResponse;
  session: SessionResponse;
  menus: MenusResponse;
  accounts: AccountsResponse;
}