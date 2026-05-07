// === Global Types สำหรับระบบสต็อกรถ ===

// สถานะสต็อกรถ
export type StockStatus = 'พร้อมขาย' | 'จองแล้ว' | 'รับเทิร์น' | 'ประมูล' | 'รับซื้อ' | 'รถคืน' | 'In Stock' | 'Ready for Sale';

// สภาพสินค้า
export type VehicleCondition = 'ใหม่' | 'มือสอง';

// === Audit Log: แก้ไขเลขตัวถัง ===
export interface ChassisEditLog {
  log_id: string;
  vehicle_id: string;
  old_chassis: string;
  new_chassis: string;
  edited_by: string;
  edit_date: string;
  reason: string;
}

// === Audit Log: ยกเลิกเอกสาร ===
export interface StockCancelLog {
  cancel_id: string;
  doc_type: string;
  doc_ref_no: string;
  doc_date: string;
  cancelled_by: string;
  cancel_date: string;
  reason: string;
}

// === เรียกเก็บรถเข้า สนญ. ===
export interface RecallHeader {
  recall_no: string;
  recall_date: string;
  from_branch_id: string;
  created_by: string;
  remark: string;
  status: 'open' | 'closed';
}

// === อนุมัติโอนย้าย ===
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

// Shared types re-exported from sub-features for cross-module use
export type { BranchItem, BranchFormData } from './stock-branch/types';
export type { WarehouseItem, WarehouseFormData } from './stock-warehouse/types';
