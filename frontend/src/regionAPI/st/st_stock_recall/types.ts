import type { StockStatus } from '../st_stock_shared/types';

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
  condition?: string;
  /** เลขถังที่คีย์เอง ไม่อยู่ใน master */
  is_manual?: boolean;
}

export interface RecallFormData {
  recall_no: string;
  recall_date: string;
  from_branch_id: string;
  created_by: string;
  requested_by?: string;
  remark: string;
  status?: string;
  cancelled_by?: string;
  cancelled_date?: string;
}

export interface RecallHistoryItem {
  id: number;
  recall_no: string;
  recall_date: string;
  from_branch_id?: string | number;
  from_branch_name: string;
  created_by: string;
  total_vehicles: number;
  status: 'pending' | 'completed' | 'cancelled' | 'hq_requested' | 'branch_acknowledged';
  remark?: string;
  /** วันที่ดำเนินการเสร็จ (ปิดงาน HQ) */
  processed_date?: string;
  vehicles?: RecallVehicle[];
  cancelled_by?: string;
  cancelled_date?: string;
}

export type ManualVehicleCondition = 'รถใหม่' | 'มือสอง';

export interface ManualVehicleFormData {
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand_name: string;
  model_name: string;
  color_name: string;
  condition: ManualVehicleCondition;
}
