// ========================================
// Shared Lookup Types
// ========================================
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

export interface ColorItem {
  color_id: number;
  color_code: string;
  color_name: string;
}

export interface EmployeeItem {
  id: number;
  employee_code: string;
  display_name: string;
}

// ========================================
// Vehicle Edit Detail (แก้ไขรายละเอียดรถ)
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
  receiver_code: string;        // รหัสผู้รับรถ
  mileage: string;              // เลขไมล์
  ref_no: string;               // เลขอ้างอิง
  transfer_no: string;          // เลขที่แจ้งย้าย
  transfer_date: string;        // วันที่แจ้งย้าย
  edit_reason: string;          // เหตุผลการแก้ไข
}

// ========================================
// Vehicle Edit Chassis (แก้ไขเลขตัวถัง)
// ========================================
export interface VehicleEditChassisFormData {
  chassis_no_old: string;       // เลขตัวถังเดิม (Lookup)
  chassis_no_new: string;       // เลขตัวถังใหม่
  sale_type: string;            // ประเภทการขาย
  contract_no: string;          // เลขที่สัญญา
  customer_code: string;        // รหัสลูกค้า
  tax_invoice_no: string;       // เลขในใบกำกับภาษี
  audit_remark: string;         // หมายเหตุการแก้ไข
}

// ========================================
// Cancellation Log (ตารางเก็บการยกเลิก)
// ========================================
export interface CancellationLogEntry {
  id: number;
  created_by: string;           // ใครเป็นคนทำ (รหัสพนักงาน)
  ref_doc_type: string;         // ประเภทเอกสารที่ยกเลิก
  ref_doc_no: string;           // เลขที่เอกสารเดิม
  void_date: string;            // วันที่และเวลาที่ยกเลิก
  void_remark: string;          // หมายเหตุการยกเลิก
}
