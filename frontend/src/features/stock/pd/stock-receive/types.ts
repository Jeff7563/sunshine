import type { StockStatus } from '../../types';

// === รายการเลขถัง (Tab รายการเลขถัง) ===
export interface ReceiveVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand: string;
  model_desc: string;
  sub_model: string;
  color: string;
  type_code: string;
  engine_size: number;
  manufacture_year: number;
  mileage: number;
  Tax_Expire_Dat?: string;
  registration_date?: string;
  location: string;
  sale_price_vat: number;
  // Cost details
  cost_before_vat?: number;
  cost_vat?: number;
  cost_total?: number;
  repair_before_vat?: number;
  repair_vat?: number;
  repair_total?: number;
  total_before_vat?: number;
  total_vat?: number;
  total_cost?: number;
  // Reference details
  tax_invoice_no?: string;
  tax_invoice_date?: string;
  transfer_no?: string;
  transfer_date?: string;
  credit_note_no?: string;
  credit_note_date?: string;
  product_type?: string;
  receive_id?: string;
  receive_date?: string;
  branch_name?: string;
  supplier_id?: string;
  stock_status?: StockStatus;
  condition?: string;
  aging_days?: number;
  receive_condition?: string | null;
  current_status?: string | null;
  invoice_no?: string;
  invoice_date?: string;
  invoice_issuer_name?: string;
  source_from?: string;
  remark?: string;
  created_by?: string;
  created_date?: string;
  contract_no?: string;
}

// === ใบรับรถเข้าสต็อก (Tab เลขที่รับรถ) ===
export interface StockReceiveItem {
  id: number;
  receive_id: string;
  receive_date: string;
  branch_id: number;
  branch_name: string;
  supplier_id: string;
  creditor_name: string;
  delivery_no: string;
  delivery_date: string;
  warehouse_id: number;
  warehouse_name: string;
  invoice_no?: string;
  invoice_date?: string;
  invoice_issuer_name?: string;
  condition: string;
  source_from?: string;
  status: 'pending' | 'received' | 'cancelled';
  remark?: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
  vehicles: ReceiveVehicleItem[];
}

// === ฟอร์ม Tab เลขที่รับรถ ===
export interface StockReceiveFormData {
  receive_id: string;
  receive_date: string;
  branch_id: number;
  supplier_id: string;
  creditor_name: string;
  delivery_no: string;
  delivery_date: string;
  warehouse_id: number;
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
  condition: string;
  source_from?: string;
  status: 'pending' | 'received' | 'cancelled';
  remark: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
}

// === ฟอร์ม Tab รายการเลขถัง ===
export interface ReceiveVehicleFormData {
  id?: number;
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand: string;
  model_desc: string;
  sub_model: string;
  color: string;
  type_code: string;
  engine_size: number;
  manufacture_year: number;
  mileage: number;
  Tax_Expire_Dat: string;
  registration_date?: string;
  location: string;
  sale_price_vat: number;
  // Cost details
  cost_before_vat: number;
  cost_vat: number;
  cost_total: number;
  repair_before_vat: number;
  repair_vat: number;
  repair_total: number;
  total_before_vat: number;
  total_vat: number;
  total_cost: number;
  // Reference details
  tax_invoice_no: string;
  tax_invoice_date: string;
  transfer_no: string;
  transfer_date: string;
  credit_note_no: string;
  credit_note_date: string;
  product_type: string;
  receive_condition: string;
  current_status: string;
  invoice_no?: string;
  invoice_date?: string;
  invoice_issuer_name?: string;
  source_from: string;
  remark: string;
  stock_status?: StockStatus;
  aging_days?: number;
  created_by?: string;
  created_date?: string;
  contract_no?: string;
}
