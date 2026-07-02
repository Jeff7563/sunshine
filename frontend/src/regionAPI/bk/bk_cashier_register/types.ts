export interface BkCashierRegisterItem {
  cashier_register_id: number;
  id: number;
  branch_id: string;
  branch_name: string;
  register_id: string;
  register_name: string;
  details?: string;
  is_active: boolean;
}

export interface BkCashierRegisterFormData {
  branch_id: string;
  branch_name: string;
  register_id: string;
  register_name: string;
  details: string;
  is_active: boolean;
}
