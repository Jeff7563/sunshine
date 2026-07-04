export interface LookupVehicleItem {
  chassis_no: string;
  brand?: string;
  model_desc?: string;
  color?: string;
  engine_no?: string;
  receive_id?: string;
  status?: string;
}

export interface BrandItem {
  brand_id: number;
  brand_code: string;
  brand_name: string;
}

export interface ModelItem {
  model_id: number;
  model_code: string;
  model_name: string;
  brand_id?: number;
  brand_name?: string;
}

export interface StockColorItem {
  color_id: number;
  color_code: string;
  color_name: string;
}

export interface EmployeeItem {
  id: number;
  employee_code: string;
  display_name: string;
}

export interface VehicleEditDetailFormData {
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  type_code: string;
  color: string;
  engine_size: string;
  contract_no: string;
  product_group: string;
  status: string;
  sale_type: string;
  new_engine_no: string;
  key_no: string;
  vin_no: string;
  vehicle_registration: string;
  sale_date: string;
  grade: string;
  grade_in: string;
  grade_out: string;
  receiver_code: string;
  mileage: string;
  ref_no: string;
  transfer_no: string;
  transfer_date: string;
  edit_reason?: string;
}

export interface VehicleEditChassisFormData {
  chassis_no_old: string;
  chassis_no_new: string;
  sale_type: string;
  contract_no: string;
  customer_code: string;
  tax_invoice_no: string;
  audit_remark?: string;
}

export interface CancellationLogEntry {
  id: number;
  created_by: string;
  ref_doc_type: string;
  ref_doc_no: string;
  void_date: string;
  void_remark: string;
}
