export interface Account {
  id: number;
  acc_user: string;
  name_user: string;
  acc_password?: string;
  acc_tel: string;
  email: string;
  acc_line: string;
  acc_facebook: string;
  nick_name_acc: string;
  acc_address: string;
  acc_address_now: string;
  acc_status: number; // 0 = ปิดใช้งาน, 1 = เปิดใช้งาน
  created_at?: string;
  updated_at?: string;
}

export interface CreateAccountRequest {
  acc_user: string;
  name_user: string;
  acc_password: string;
  acc_tel?: string;
  email?: string;
  acc_line?: string;
  acc_facebook?: string;
  nick_name_acc?: string;
  acc_address?: string;
  acc_address_now?: string;
  acc_status?: number;
}

export interface UpdateAccountRequest {
  name_user?: string;
  acc_password?: string; // ถ้าว่างไม่เปลี่ยน
  acc_tel?: string;
  email?: string;
  acc_line?: string;
  acc_facebook?: string;
  nick_name_acc?: string;
  acc_address?: string;
  acc_address_now?: string;
  acc_status?: number;
}
