import type { StockStatus } from '../types';

// === รายการเลขถัง (Tab รายการเลขถัง) ===
export interface ReceiveVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  key_no: string;
  license_plate: string;
  brand: string;
  model: string;
  sub_model: string;
  variant: string;
  color: string;
  type_code: string;
  cc: number;
  year: number;
  product_type: string;
  vehicle_condition: 'new' | 'used';
  mileage: number;
  reference_no: string;
  receiver_code: string;
  receive_location: string;
  transfer_notice_no: string;
  transfer_notice_date: string;
  last_receive_date: string;
  tax_expire_date?: string;
  storage_location: string;
  sell_price_vat: number;
  stock_status?: StockStatus;
  aging_days?: number;
  inbound_grade?: string | null;
  outbound_grade?: string | null;
  source_from?: string;
  remark?: string;
  created_by?: string;
  created_date?: string;
}

// === ใบรับรถเข้าสต็อก (Tab เลขที่รับรถ) ===
export interface StockReceiveItem {
  id: number;
  receive_code: string;
  receive_date: string;
  branch_id: number;
  branch_name: string;
  creditor_code: string;
  creditor_name: string;
  delivery_no: string;
  delivery_date: string;
  warehouse_id: number;
  warehouse_name: string;
  invoice_no?: string;
  invoice_date?: string;
  invoice_issuer_name?: string;
  condition: string;
  status: 'pending' | 'received' | 'cancelled';
  remark?: string;
  created_by?: string;
  created_date?: string;
  vehicles: ReceiveVehicleItem[];
}

// === ฟอร์ม Tab เลขที่รับรถ ===
export interface StockReceiveFormData {
  receive_code: string;
  receive_date: string;
  branch_id: number;
  creditor_code: string;
  creditor_name: string;
  delivery_no: string;
  delivery_date: string;
  warehouse_id: number;
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
  condition: string;
  status: 'pending' | 'received' | 'cancelled';
  remark: string;
  created_by?: string;
  created_date?: string;
}

// === ฟอร์ม Tab รายการเลขถัง ===
export interface ReceiveVehicleFormData {
  chassis_no: string;
  engine_no: string;
  key_no: string;
  license_plate: string;
  brand: string;
  model: string;
  sub_model: string;
  variant: string;
  color: string;
  type_code: string;
  cc: number;
  year: number;
  product_type: string;
  vehicle_condition: 'new' | 'used';
  mileage: number;
  reference_no: string;
  receiver_code: string;
  receive_location: string;
  transfer_notice_no: string;
  transfer_notice_date: string;
  last_receive_date: string;
  tax_expire_date: string;
  storage_location: string;
  sell_price_vat: number;
  inbound_grade: string;
  outbound_grade: string;
  source_from: string;
  remark: string;
  aging_days?: number;
  created_by?: string;
  created_date?: string;
}
