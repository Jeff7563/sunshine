export interface RepairLineItem {
  id: number;
  item_name: string;
  quantity: number;
  unit_cost: number;
  item_vat: number;
  total_inc_vat: number;
}

export interface StockRepairItem {
  id: number;
  job_no: string;
  chassis_no: string;
  brand: string;
  model_desc: string;
  sub_model: string;
  color: string;
  license_plate: string;
  branch_id: number;
  staff_id: string;
  mechanic_id: string;
  record_date: string;
  vat_rate: number;
  current_status: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  repair_items: RepairLineItem[];
}

export interface StockRepairFormData {
  job_no: string;
  chassis_no: string;
  brand: string;
  model_desc: string;
  sub_model: string;
  color: string;
  license_plate: string;
  branch_id: number;
  staff_id: string;
  mechanic_id: string;
  record_date: string;
  vat_rate: number;
  current_status: string;
  created_by?: string;
  created_date?: string;
}

export interface RepairLineFormData {
  item_name: string;
  quantity: number;
  unit_cost: number;
}
