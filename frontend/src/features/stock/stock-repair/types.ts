export interface RepairLineItem {
  id: number;
  item_name: string;
  quantity: number;
  unit_cost: number;
  total: number;
}

export interface StockRepairItem {
  id: number;
  job_no: string;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  sub_model: string;
  color: string;
  license_plate: string;
  branch_id: number;
  staff_id: string;
  mechanic_id: string;
  record_date: string;
  vat_rate: number;
  current_status: string;
  repair_items: RepairLineItem[];
}

export interface StockRepairFormData {
  job_no: string;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  sub_model: string;
  color: string;
  license_plate: string;
  branch_id: number;
  staff_id: string;
  mechanic_id: string;
  record_date: string;
  vat_rate: number;
  current_status: string;
}

export interface RepairLineFormData {
  item_name: string;
  quantity: number;
  unit_cost: number;
}
