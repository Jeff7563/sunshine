import type { MotorcycleBase } from '../st_stock_transfer/types';

export type RepairStatus = 'pending' | 'repairing' | 'completed' | 'cancelled';
export type VehicleGrade = 'A+' | 'A' | 'B' | 'C' | 'N/A';

export interface RepairLineItem {
  id: number;
  item_name: string;
  quantity: number;
  unit_cost: number;
  item_vat: number;
  total_inc_vat: number;
}

export interface StockRepairItem extends MotorcycleBase {
  id: number;
  record_no: string;
  job_no: string;
  license_plate?: string;
  sub_model?: string;
  branch_id: number;
  staff_id: string;
  staff_name?: string;
  mechanic_id: string;
  mechanic_name?: string;
  record_date: string;
  contract_no?: string;
  vat_rate: number;
  current_status: RepairStatus;
  vehicle_grade?: VehicleGrade;
  repair_items: RepairLineItem[];
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
}

export type StockRepairFormData = Omit<StockRepairItem, 'id' | 'repair_items'>;
export type RepairLineFormData = Omit<RepairLineItem, 'id'>;

export interface AuthAccount {
  acc_user?: string;
  acc_fname?: string;
  acc_lname?: string;
  username?: string;
  display_name?: string;
  role?: string;
  branch_id?: number;
  branch_code?: string;
  branch_name?: string;
  department?: string;
}
