import type { StockStatus } from '../types';

// ========================================
// Transfer Between Branch (โอนย้ายระหว่างสาขา)
// ========================================
export interface TransferBranchFormData {
  transfer_date: string;
  transfer_no: string;
  recall_no: string;
  from_branch_id: number;
  from_warehouse_id: number;
  to_branch_id: number;
  to_warehouse_id: number;
  transfer_staff_id: string;
  receiver_staff_id: string;
  approver_id: string;
  approved_date: string;
  carrier_id1: string;
  carrier_id2: string;
  remark: string;
  created_by?: string;
  created_date?: string;
}

export interface TransferBranchVehicle {
  id: number;
  from_warehouse_id: number;
  brand: string;
  model_desc: string;
  color: string;
  type_code: string;
  engine_size: string;
  chassis_no: string;
  condition: string;          // รถใหม่/มือสอง
  transfer_status: string;    // Y = โอนย้ายสมบูรณ์
}

export interface TransferBranchItem extends TransferBranchFormData {
  id: number;
  vehicles: TransferBranchVehicle[];
  created_by: string;
  created_date: string;
}

// ========================================
// Transfer Warehouse (โอนย้ายคลัง)
// ========================================
export interface TransferWarehouseFormData {
  transfer_date: string;
  transfer_no: string;
  from_branch_id: number;
  from_warehouse_id: number;
  to_warehouse_id: number;
  transfer_staff_id: string;
  remark: string;
  created_by?: string;
  created_date?: string;
}

export interface TransferWarehouseVehicle {
  id: number;
  brand: string;
  model_desc: string;
  color: string;
  type_code: string;
  engine_size: string;
  chassis_no: string;
  condition: string;
}

export interface TransferWarehouseItem extends TransferWarehouseFormData {
  id: number;
  vehicles: TransferWarehouseVehicle[];
  created_by: string;
  created_date: string;
}

// ========================================
// Transfer Receiving (รับโอนย้าย)
// ========================================
export interface TransferReceivingFormData {
  transfer_date: string;
  transfer_no: string;
  receive_date: string;
  dispatch_branch_id: number;
  receiving_branch_id: number;
  to_warehouse_id: number;
  sender_staff_id: string;
  receiver_staff_id: string;
  approver_id: string;
  created_by?: string;
  created_date?: string;
  remark?: string;
}

export interface TransferReceivingVehicle {
  id: number;
  brand: string;
  model_desc: string;
  color: string;
  type_code: string;
  engine_size: string;
  chassis_no: string;
  engine_no: string;
  transfer_status: string;   // PS = พร้อมขาย
  aging_days: number;
}

export interface TransferReceivingItem extends TransferReceivingFormData {
  id: number;
  vehicles: TransferReceivingVehicle[];
  created_by: string;
  created_date: string;
}

// ========================================
// Recall HQ (เรียกเก็บรถเข้า สนญ.)
// ========================================
export interface RecallFormData {
  recall_no: string;
  recall_date: string;
  from_branch_id: string;
  created_by: string;
  remark: string;
}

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
  status: string;             // ปิด/เรียกใช้แล้ว
  status_date: string;
}

// ========================================
// Transfer Approval (อนุมัติโอนย้าย)
// ========================================
export interface TransferApprovalFormData {
  approval_no: string;          // เช่น APP-6904-001
  transfer_date: string;
  receive_date: string;
  transfer_no: string;
  dispatch_branch_id: number;
  receiving_branch_id: number;
  to_warehouse_id: number;
  sender_staff_id: string;
  from_warehouse_id: number;
}

export interface TransferApprovalVehicle {
  id: number;
  brand: string;
  model_desc: string;
  color: string;
  type_code: string;
  engine_size: string;
  chassis_no: string;
  engine_no: string;
  transfer_status: string;     // PS = พร้อมขาย
  approved_status: 'Pending' | 'Approved' | 'Rejected';
  approved_by: string;
  approved_date: string;
}

export interface TransferApprovalItem extends TransferApprovalFormData {
  id: number;
  vehicles: TransferApprovalVehicle[];
  created_by: string;
  created_date: string;
}

// ========================================
// Vehicle Edit Detail (แก้ไขรายละเอียดรถ / FChgEngno)
// ========================================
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
  status: string;               // N = ใหม่ / O = เก่า
  sale_type: string;            // ประเภทการขาย (C)
  new_engine_no: string;
  key_no: string;
  vin_no: string;
  vehicle_registration: string;
  sale_date: string;
  grade: string;                // เกรดสินค้า
  grade_in: string;             // เกรด(ขาเข้า)
  grade_out: string;            // เกรด(ขาออก)
}

// ========================================
// Vehicle Edit Chassis (แก้ไขเลขตัวถัง / FChgStr)
// ========================================
export interface VehicleEditChassisFormData {
  chassis_no_old: string;       // เลขตัวถังเดิม (Lookup)
  chassis_no_new: string;       // เลขตัวถังใหม่
  sale_type: string;            // ประเภทการขาย
  contract_no: string;          // เลขที่สัญญา
  customer_code: string;        // รหัสลูกค้า
  tax_invoice_no: string;       // เลขในใบกำกับภาษี
}

// ========================================
// Cancellation Log (ตารางเก็บการยกเลิก) — Shared
// ========================================
export interface CancellationLogEntry {
  id: number;
  created_by: string;           // ใครเป็นคนทำ (รหัสพนักงาน)
  ref_doc_type: string;         // ประเภทเอกสารที่ยกเลิก
  ref_doc_no: string;           // เลขที่เอกสารเดิม
  void_date: string;            // วันที่และเวลาที่ยกเลิก
  void_remark: string;          // หมายเหตุการยกเลิก
}

// ========================================
// Legacy compat — Re-export old names
// ========================================
export type StockTransferFormData = TransferBranchFormData;
export interface TransferVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  color: string;
  cc: number;
  type: string;
}
export type TransferVehicleFormData = Omit<TransferVehicleItem, 'id'>;
export interface StockTransferItem extends TransferBranchFormData {
  id: number;
  transfer_code: string;
  from_branch_name: string;
  from_warehouse_name: string;
  to_branch_name: string;
  to_warehouse_name: string;
  status: 'completed' | 'cancelled';
  note?: string;
  vehicles: TransferVehicleItem[];
  created_by: string;
  created_date: string;
}
export interface ImportRecord {
  id: number;
  import_code: string;
  import_date: string;
  transfer_code: string;
  from_branch_name: string;
  from_warehouse_name: string;
  to_branch_name: string;
  to_warehouse_name: string;
  vehicles: TransferVehicleItem[];
  status: 'imported' | 'pending';
}
