// Shared stock types (migrated from features/stock)

export type StockStatus = 'พร้อมขาย' | 'จองแล้ว' | 'ขายแล้ว' | 'รับเทิร์น' | 'ประมูล' | 'รับซื้อ' | 'รถคืน' | 'In Stock' | 'Ready for Sale';

export type VehicleCondition = 'ใหม่' | 'มือสอง';

export type TaxInvoiceType = 'PURCHASE' | 'SALE' | 'RECEIPT';

// Stock-specific audit types (simpler input shape for createAuditEntry)
export interface AuditFieldChange {
  field_name: string;
  field_label: string;
  old_value: string | null;
  new_value: string | null;
}

export interface AuditActionLog {
  log_id: string;
  action_type: 'CREATE' | 'UPDATE' | 'DELETE' | 'CANCEL' | 'VOID' | 'RECEIVE' | 'TRANSFER_INT' | 'TRANSFER_EXT' | 'EXPORT';
  module_name: string;
  ref_no: string;
  vehicle_id?: string;
  performed_by: string;
  performed_at: string;
  reason?: string;
  changes?: AuditFieldChange[];
  doc_no?: string;
}

export interface ChassisEditLog {
  log_id: string;
  vehicle_id: string;
  old_chassis: string;
  new_chassis: string;
  edited_by: string;
  edit_date: string;
  reason: string;
}

export interface StockCancelLog {
  cancel_id: string;
  doc_type: string;
  doc_ref_no: string;
  doc_date: string;
  cancelled_by: string;
  cancel_date: string;
  reason: string;
}

export interface RecallHeader {
  recall_no: string;
  recall_date: string;
  from_branch_id: string;
  created_by: string;
  remark: string;
  status: 'open' | 'closed';
}

export interface TransferApprovalItem {
  id: number;
  approval_no: string;
  transfer_date: string;
  receive_date: string;
  transfer_no: string;
  dispatch_branch_id: string;
  dispatch_branch_name: string;
  receiving_branch_id: string;
  receiving_branch_name: string;
  to_warehouse_id: string;
  to_warehouse_name: string;
  sender_staff_id: string;
  sender_staff_name: string;
  approved_status: 'pending' | 'approved' | 'rejected';
  approved_by?: string;
  approved_date?: string;
  vehicles: TransferApprovalVehicle[];
}

export interface TransferApprovalVehicle {
  from_warehouse_id: string;
  brand: string;
  model_desc: string;
  color: string;
  type_code: string;
  engine_size: string;
  chassis_no: string;
  engine_no: string;
  transfer_status: string;
}

export interface MasterVehicle {
  vehicle_id: string;
  chassis_no: string;
  engine_no: string;
  brand_name: string;
  model_name: string;
  sub_model?: string;
  color_name: string;
  engine_size: number;
  manufacture_year: number;
  license_plate?: string;
  type_code?: string;
  branch_id: number;
  branch_name: string;
  warehouse_id: number;
  warehouse_name: string;
  stock_status: StockStatus;
  condition: VehicleCondition;
  cost_price?: number;
  vat_amount?: number;
  total_cost?: number;
  sale_price_vat?: number;
  contract_no?: string;
  sale_date?: string;
  sale_type?: string;
  grade_in?: string;
  grade_out?: string;
  mileage?: number;
  key_no?: string;
  transfer_no?: string;
  transfer_date?: string;
  ref_no?: string;
  vehicle_registration?: string;
  edit_reason?: string;
  receive_id?: string;
  receive_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export type { BranchItem, BranchFormData } from '@/regionAPI/og/og_branch/types';
export type WarehouseItem = any;
export type WarehouseFormData = any;
