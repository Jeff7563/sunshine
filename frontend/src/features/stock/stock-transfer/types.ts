import type { StockStatus } from '../types';

/**
 * 🏍️ SUNSHINE MOTORCYCLE BASE TYPES
 * มาตรฐานข้อมูลรถมอเตอร์ไซค์พื้นฐานของระบบ
 */
export interface MotorcycleBase {
  id: number;
  chassis_no: string;           // เลขตัวถัง (VIN)
  engine_no?: string;           // เลขเครื่องยนต์
  brand: string;                // ยี่ห้อ
  model_name: string;           // รุ่น (มาตรฐาน)
  model_desc?: string;          // รุ่น (Legacy Alias)
  model?: string;               // รุ่น (Legacy Alias)
  color: string;                // สีรถ
  type_code: string;            // แบบ (TH)
  engine_size: string;          // ขนาดเครื่องยนต์ (CC)
  condition: 'รถใหม่' | 'มือสอง' | string;
}

/**
 * 📦 STOCK TRANSFER VEHICLE
 * ข้อมูลรถในรายการโอนย้าย (มีสถานะและผลการอนุมัติ)
 */
export interface TransferVehicle extends MotorcycleBase {
  transfer_status?: string;     // PS = พร้อมขาย, Y = โอนสำเร็จ
  approved_status?: 'Pending' | 'Approved' | 'Rejected';
  approved_by?: string;
  approved_date?: string;
  from_warehouse_id?: number;
  to_warehouse_id?: number;
  aging_days?: number;
}

/**
 * 📄 STOCK TRANSFER DOCUMENT
 * มาตรฐานข้อมูลหัวเอกสารใบโอนย้าย
 */
export type TransferType = 'branch' | 'warehouse' | 'receiving' | 'approval';
export type TransferStatus = 'pending' | 'approved' | 'received' | 'completed' | 'cancelled';

export interface StockTransferItem {
  id: number;
  transfer_no: string;          // เลขที่ใบโอนย้าย
  transfer_date: string;        // วันที่โอนย้าย
  transfer_type: TransferType;  // ประเภทการโอน
  status: TransferStatus;       // สถานะใบงาน
  
  // สาขาและคลัง
  from_branch_id: number;
  from_warehouse_id: number;
  to_branch_id?: number;        // (Optional สำหรับโอนภายในคลัง)
  to_warehouse_id: number;
  
  // ชื่อสาขา/คลัง (สำหรับแสดงผล)
  from_branch_name?: string;
  from_warehouse_name?: string;
  to_branch_name?: string;
  to_warehouse_name?: string;

  // พนักงานและผู้อนุมัติ
  transfer_staff_id: string;    // พนักงานที่โอน
  receiver_staff_id?: string;   // พนักงานที่รับ
  approver_id?: string;         // ผู้อนุมัติ
  approved_date?: string;
  
  // ข้อมูลเสริม
  recall_no?: string;           // เลขที่ใบเรียกเก็บ (ถ้ามี)
  receive_date?: string;        // วันที่รับรถจริง
  remark?: string;              // หมายเหตุ
  
  // รายการรถมอเตอร์ไซค์
  vehicles: TransferVehicle[];
  
  // Metadata
  created_by: string;
  created_date: string;
  cancelled_by?: string;
  cancelled_date?: string;
}

// ========================================
// 🔄 LEGACY COMPATIBILITY (จะค่อยๆ ทยอยเปลี่ยนออก)
// ========================================
export type TransferBranchFormData = Omit<StockTransferItem, 'id' | 'vehicles' | 'status' | 'transfer_type'> & {
  carrier_id1?: string;
  carrier_id2?: string;
};
export type TransferWarehouseFormData = Omit<StockTransferItem, 'id' | 'vehicles' | 'status' | 'transfer_type' | 'to_branch_id'>;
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
  created_by: string;
  created_date: string;
  remark?: string;
}

// ข้อมูลฟอร์มที่ใช้ใน Component ต่างๆ
export type StockTransferFormData = any; // ใช้ชั่วคราวเพื่อรอ Refactor useTransferForm
export type TransferVehicleFormData = Omit<TransferVehicle, 'id'>;

/**
 * 🏢 RECALL HQ TYPES
 */
export interface RecallFormData {
  recall_no: string;
  recall_date: string;
  from_branch_id: string;
  created_by: string;
  remark: string;
}

export interface RecallVehicle extends MotorcycleBase {
  warehouse_id: string;
  warehouse_name: string;
  transfer_no: string;
  aging_days: number;
  stock_status: StockStatus;
  status: string;
  status_date: string;
}

/**
 * 🛠️ VEHICLE EDIT TYPES (FChg)
 */
export interface VehicleEditDetailFormData extends MotorcycleBase {
  contract_no: string;
  product_group: string;
  sale_type: string;
  new_engine_no: string;
  key_no: string;
  vin_no: string;
  vehicle_registration: string;
  sale_date: string;
  grade: string;
}

export interface VehicleEditChassisFormData {
  chassis_no_old: string;
  chassis_no_new: string;
  sale_type: string;
  contract_no: string;
  customer_code: string;
  tax_invoice_no: string;
}

/**
 * 📝 CANCELLATION LOG
 */
export interface CancellationLogEntry {
  id: number;
  created_by: string;
  ref_doc_type: string;
  ref_doc_no: string;
  void_date: string;
  void_remark: string;
}

// Re-exports for standardized module access
export type { TransferApprovalItem, TransferApprovalVehicle } from '../types';
export type TransferWarehouseVehicle = TransferVehicle;
export type TransferReceivingVehicle = TransferVehicle;
export type TransferBranchVehicle = TransferVehicle;

