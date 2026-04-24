// Global Types for Sunshine Application

export interface User {
  acc_id: number;
  acc_user: string;
  acc_fname: string;
  acc_lname: string;
  acc_duty: string;
  acc_tel: string;
  email?: string;
  acc_status?: string;
  group_com_id_acc?: number;
  branch_id?: number;
  position_id?: number;
  dep_id?: number;
  ukh_id?: number;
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
  role?: string;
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

export interface CommonResponse<T = any> {
  success?: boolean;
  error?: string;
  message?: string;
  data?: T;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Motorcycle {
  motorcycle_id: number;
  model_id: number;
  type_id: number;
  coler_id: number;
  year: number;
  license_plate?: string;
  cc: number;
  Model?: MotorcycleModel;
  Type?: MotorcycleType;
  Coler?: MotorcycleColer;
}

export interface MotorcycleModel {
  model_id: number;
  model_name: string;
  brand_id: number;
}

export interface MotorcycleBrand {
  brand_id: number;
  brand_name: string;
}

export interface MotorcycleType {
  type_id: number;
  type_name: string;
}

export interface MotorcycleColer {
  coler_id: number;
  coler_name: string;
}

export interface StockItem {
  item_id: number;
  motorcycle_id: number;
  warehouse_id: number;
  quantity: number;
  status: string;
}

export interface Warehouse {
  warehouse_id: number;
  warehouse_name: string;
  location?: string;
  capacity?: number;
}

export interface Branch {
  branch_id: number;
  branch_name: string;
  address?: string;
  phone?: string;
}

export interface Sale {
  sale_id: number;
  motorcycle_id: number;
  customer_name: string;
  customer_phone: string;
  sale_price: number;
  sale_date: Date;
  payment_method: string;
  notes?: string;
}

export interface Premium {
  premium_id: number;
  premium_name: string;
  price: number;
}

export interface ProductType {
  type_id: number;
  type_name: string;
  description?: string;
}