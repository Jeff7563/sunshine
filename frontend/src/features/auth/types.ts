// Auth Feature Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  user_id?: number;
  AccID: number;
  username: string;
  AccUser: string;
  first_name: string;
  last_name: string;
  duty: string;
  email?: string;
  tel?: string;
  AccStatus?: string;
  GroupComID_acc?: number;
  BranchID?: number;
  PositionID?: number;
  DepID?: number;
  menus?: Menu[];
  issued_at?: Date;
  expires_at?: Date;
}

export interface Menu {
  menu_id: number;
  menu_name: string;
  menu_path: string;
  parent_id: number;
  sequence: number;
}