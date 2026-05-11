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
  acc_id: number;
  acc_user: string;
  acc_fname: string;
  acc_lname: string;
  department: string;
  department_key: string;
  department_group: string;
  group_com_id_acc: number;
  branch_id: number;
  position_id: number;
  dep_id: number;
  ukh_id: number;
  id_card: string;
  acc_sex: string;
  pre_name_acc: number;
  nick_name_acc: string;
  acc_line: string;
  acc_facebook: string;
  acc_pic_show_name: string;
  acc_address: string;
  acc_address_now: string;
  acc_start: string;
  acc_end: string;
  on_off: string;
  off_status: string;
  signature_acc: string;
  bank_id: string;
  bank_name: string;
  update_pass_date?: string;
}

export interface AuthResponse {
  token: string;
  account: Account;
  menus: UserMenu[];
}