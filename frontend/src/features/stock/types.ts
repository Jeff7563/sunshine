// === Global Types สำหรับระบบสต็อกรถ ===

// สถานะสต็อกรถ
export type StockStatus = 'พร้อมขาย' | 'จองแล้ว' | 'ขายแล้ว' | 'รับเทิร์น' | 'ประมูล' | 'รับซื้อ' | 'รถคืน' | 'In Stock' | 'Ready for Sale';

// สภาพสินค้า
export type VehicleCondition = 'ใหม่' | 'มือสอง' | 'รถใหม่' | 'รถมือสอง';

/**
 * Requirement #51: ประเภทใบกำกับภาษี (Tax Invoice Types)
 * ต้องแยกประเภทให้ชัดเจนในทุกระบบ
 */
export type TaxInvoiceType = 'PURCHASE' | 'SALE' | 'RECEIPT';

/**
 * Requirement #49: Audit Log สำหรับการแก้ไข (Field-level tracking)
 */
export interface AuditFieldChange {
  field_name: string;      // ชื่อฟิลด์ที่แก้ไข เช่น 'color', 'engine_no'
  field_label: string;     // ป้ายชื่อภาษาไทย เช่น 'สีรถ', 'เลขเครื่อง'
  old_value: string | null;
  new_value: string | null;
}

/**
 * Requirement #48-50: มาตรฐาน Audit Log กลาง
 */
export interface AuditActionLog {
  log_id: string;
  action_type: 'CREATE' | 'UPDATE' | 'DELETE' | 'CANCEL' | 'VOID' | 'RECEIVE' | 'TRANSFER_INT' | 'TRANSFER_EXT' | 'EXPORT';
  module_name: string;     // เช่น 'stock-receive', 'vehicle-edit'
  ref_no: string;          // เลขที่เอกสารหรือเลขตัวถังที่อ้างอิง
  vehicle_id?: string;     // Requirement #52: Single Source of Truth
  performed_by: string;    // ชื่อผู้ทำรายการ
  performed_at: string;    // ISO Timestamp
  reason?: string;         // เหตุผลการทำรายการ
  changes?: AuditFieldChange[]; // รายการฟิลด์ที่เปลี่ยน (กรณี UPDATE)
}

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
  from_branch_id: number | string;
  from_branch_name: string;
  from_warehouse_id: number | string;
  from_warehouse_name: string;
  to_branch_id: number | string;
  to_branch_name: string;
  to_warehouse_id: number | string;
  to_warehouse_name: string;
  sender_staff_id: string;
  sender_staff_name: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'received' | 'cancelled';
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

// === Master Vehicle: Single Source of Truth ===
export interface MasterVehicle {
  vehicle_id: string;      // Unique ID (UUID or internal)
  chassis_no: string;      // Key lookup
  engine_no: string;
  brand_name: string;
  model_name: string;
  sub_model?: string;
  color_name: string;
  engine_size: number;
  manufacture_year: number;
  license_plate?: string;
  type_code?: string; // 🏷️ เพิ่มแบบ (TH) เข้าไปในเล่มทะเบียนหลักครับนาย
  
  // Stock Status
  branch_id: number;
  branch_name: string;
  warehouse_id: number;
  warehouse_name: string;
  stock_status: StockStatus;
  condition: VehicleCondition;
  
  // Cost Information (Synced from Stock Cost)
  cost_price?: number;
  vat_amount?: number;
  total_cost?: number;
  
  // Sale Information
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
  
  // Metadata
  receive_id?: string;     // อ้างอิงใบรับรถล่าสุด
  receive_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// Shared types re-exported from parameters for cross-module use
export type { BranchItem, BranchFormData } from '../parameters/setup-organization/branch/types';
export type { WarehouseItem, WarehouseFormData } from '../parameters/setup-organization/warehouse/types';
