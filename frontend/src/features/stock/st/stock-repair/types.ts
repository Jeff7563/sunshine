<<<<<<< HEAD:frontend/src/features/stock/stock-repair/types.ts
import type { MotorcycleBase } from '../stock-transfer/types';
import type { StockBranch } from '../stock-branch/types';
=======
import type { MotorcycleBase } from '../../tf/stock-transfer/types';
import type { BranchItem } from '../../types';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/types.ts

/**
 * 🛠️ REPAIR TYPES
 */
export type RepairStatus = 'pending' | 'repairing' | 'completed' | 'cancelled';
export type VehicleGrade = 'A+' | 'A' | 'B' | 'C' | 'N/A';

/**
 * 🛠️ REPAIR LINE ITEM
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
 * 🏍️ REPAIR JOB DOCUMENT
 */
export interface StockRepairItem extends MotorcycleBase {
  id: number;
  record_no: string;      // เลขที่บันทึก (Manual Key-in)
  job_no: string;         // เลขที่ JOB (Auto-run)
  license_plate?: string;
  sub_model?: string;
  
  branch_id: number;
  staff_id: string;
  mechanic_id: string;
  record_date: string;
  
  vat_rate: number;
  current_status: RepairStatus;
  vehicle_grade?: VehicleGrade;   // เกรดรถหลังซ่อม
  
  repair_items: RepairLineItem[];
  
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
}

/**
 * 🔄 FORM DATA TYPES
 */
export type StockRepairFormData = Omit<StockRepairItem, 'id' | 'repair_items'>;
export type RepairLineFormData = Omit<RepairLineItem, 'id'>;

/**
 * 🔐 AUTH TYPES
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

