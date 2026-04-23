import type { StockStatus } from '../types';

export interface RecallVehicle {
  id: number;
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand_name: string;
  model_name: string;
  color_name: string;
  warehouse_id: string;
  warehouse_name: string;
  transfer_no: string;
  aging_days: number;
  stock_status: StockStatus;
  status: string;
  status_date: string;
}

export interface RecallFormData {
  recall_no: string;
  recall_date: string;
  from_branch_id: string;
  created_by: string;
  remark: string;
}
