import type { MotorcycleBase } from '../../tf/stock-transfer/types';
import type { BranchItem } from '../../types';

/**
 * ๐ ๏ธ REPAIR TYPES
 */
export type RepairStatus = 'pending' | 'repairing' | 'completed' | 'cancelled';
export type VehicleGrade = 'A+' | 'A' | 'B' | 'C' | 'N/A';

/**
 * ๐ ๏ธ REPAIR LINE ITEM
 */
export interface RepairLineItem {
  id: number;
  item_name: string;
  quantity: number;
  unit_cost: number;
  item_vat: number;
  total_inc_vat: number;
}

/**
 * ๐๏ธ REPAIR JOB DOCUMENT
 */
export interface StockRepairItem extends MotorcycleBase {
  id: number;
  record_no: string;      // เน€เธฅเธเธ—เธตเนเธเธฑเธเธ—เธถเธ (Manual Key-in)
  job_no: string;         // เน€เธฅเธเธ—เธตเน JOB (Auto-run)
  license_plate?: string;
  sub_model?: string;
  
  branch_id: number;
  staff_id: string;
  mechanic_id: string;
  record_date: string;
  
  vat_rate: number;
  current_status: RepairStatus;
  vehicle_grade?: VehicleGrade;   // เน€เธเธฃเธ”เธฃเธ–เธซเธฅเธฑเธเธเนเธญเธก
  
  repair_items: RepairLineItem[];
  
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
}

/**
 * ๐” FORM DATA TYPES
 */
export type StockRepairFormData = Omit<StockRepairItem, 'id' | 'repair_items'>;
export type RepairLineFormData = Omit<RepairLineItem, 'id'>;

/**
 * ๐” AUTH TYPES
 */
export interface AuthAccount {
  acc_user?: string;
  acc_fname?: string;
  acc_lname?: string;
  username?: string;
  display_name?: string;
  role?: string;
  branch_id?: number;
}

export { type StockBranch };

