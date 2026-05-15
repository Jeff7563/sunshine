export interface CashierRegisterItem {
  cashier_register_id: number;
  id: number;
  branch_id: string;
  branch_name: string;
  register_id: string;
  register_name: string;
  details?: string;
  is_active: boolean;
}

export interface CashierRegisterFormData {
  branch_id: string;
  branch_name: string;
  register_id: string;
  register_name: string;
  details: string;
  is_active: boolean;
}

export interface BranchLookup {
  branch_id: string;
  branch_code: string;
  branch_name: string;
  branch_location?: string;
}