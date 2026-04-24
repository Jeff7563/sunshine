import { UserMenu } from "../../services/menuApi";

// Auth Feature Types
export interface AuthState {
  account: Account | null;
  token: string | null;
  menus: UserMenu[];
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface Account {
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
  role: string;
  update_pass_date?: string;
}

export interface AuthResponse {
  token: string;
  account: Account;
  menus: UserMenu[];
}