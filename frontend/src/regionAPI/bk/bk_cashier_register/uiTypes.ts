export type {
  BkCashierRegisterItem as CashierRegisterItem,
  BkCashierRegisterFormData as CashierRegisterFormData,
} from '@/regionAPI/bk/bk_cashier_register/types';

export interface BranchLookup {
  branch_id: string;
  branch_code: string;
  branch_name: string;
  branch_location?: string;
}
