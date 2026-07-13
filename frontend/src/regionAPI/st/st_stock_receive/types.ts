import { z } from 'zod';
import type { StockStatus } from '../st_stock_shared/types';

export interface ReceiveAccessoryItem {
  id: number;
  code: string;
  name: string;
  price: number;
  quantity: number;
  includeName?: boolean;
}

export interface ReceiveVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand: string;
  model_desc: string;
  sub_model: string;
  color: string;
  // id อ้างอิง master (ใช้ส่งให้ backend — backend ต้องการ id ไม่ใช่ชื่อ)
  brand_id?: number;
  model_id?: number;
  submodel_id?: number;
  color_id?: number;
  type_code: string;
  engine_size: number;
  manufacture_year: number;
  mileage: number;
  Tax_Expire_Dat?: string;
  registration_date?: string;
  location: string;
  sale_price_vat: number;
  cost_before_vat?: number;
  cost_vat?: number;
  cost_total?: number;
  repair_before_vat?: number;
  repair_vat?: number;
  repair_total?: number;
  total_before_vat?: number;
  total_vat?: number;
  total_cost?: number;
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
  contract_no?: string;
  invoice_issuer_name?: string;
  source_from?: string;
  vehicle_source?: string;
  incoming_condition?: string;
  outgoing_grade?: string;
  accessories?: ReceiveAccessoryItem[];
  remark?: string;
  created_by?: string;
  created_date?: string;
}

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
  is_separate_invoice?: boolean;
  condition: string;
  source_from?: string;
  vehicle_source?: string;
  incoming_condition?: string;
  outgoing_grade?: string;
  status: 'pending' | 'received' | 'cancelled';
  remark?: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
  vehicles: ReceiveVehicleItem[];
  attachments?: string[];
}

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
  is_separate_invoice?: boolean;
  condition: string;
  source_from?: string;
  vehicle_source?: string;
  incoming_condition?: string;
  outgoing_grade?: string;
  status: 'pending' | 'received' | 'cancelled';
  remark: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
  attachments?: string[];
}

export interface ReceiveVehicleFormData {
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand: string;
  model_desc: string;
  sub_model: string;
  color: string;
  // id อ้างอิง master (ใช้ส่งให้ backend)
  brand_id?: number;
  model_id?: number;
  submodel_id?: number;
  color_id?: number;
  type_code: string;
  engine_size: number;
  manufacture_year: number;
  mileage: number;
  Tax_Expire_Dat: string;
  registration_date?: string;
  location: string;
  sale_price_vat: number;
  cost_before_vat: number;
  cost_vat: number;
  cost_total: number;
  repair_before_vat: number;
  repair_vat: number;
  repair_total: number;
  total_before_vat: number;
  total_vat: number;
  total_cost: number;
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
  vehicle_source?: string;
  incoming_condition?: string;
  outgoing_grade?: string;
  accessories?: ReceiveAccessoryItem[];
  remark: string;
  stock_status?: StockStatus;
  aging_days?: number;
  created_by?: string;
  created_date?: string;
  contract_no?: string;
}

export const stockReceiveFormSchema = z.object({
  receive_id: z.string().min(1, 'กรุณาระบุเลขรับ'),
  receive_date: z.string().min(1, 'กรุณาระบุวันรับ')
    .refine((dateStr) => {
      const receiveDate = new Date(dateStr);
      receiveDate.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const diffTime = today.getTime() - receiveDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 3;
    }, { message: 'ไม่อนุญาตให้รับรถย้อนหลังเกิน 3 วัน' })
    .refine((dateStr) => {
      const receiveDate = new Date(dateStr);
      receiveDate.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return receiveDate.getTime() <= today.getTime();
    }, { message: 'ไม่อนุญาตให้บันทึกรับรถล่วงหน้า' }),
  branch_id: z.number().min(1, 'กรุณาเลือกสาขาที่รับสินค้า'),
  source_from: z.string().min(1, 'กรุณาเลือกประเภทที่มา'),
  supplier_id: z.string().optional().nullable(),
  creditor_name: z.string().optional().nullable(),
  delivery_no: z.string().optional().nullable(),
  delivery_date: z.string().optional().nullable(),
  warehouse_id: z.number().optional().nullable(),
  invoice_no: z.string().optional().nullable(),
  invoice_date: z.string().optional().nullable(),
  invoice_issuer_name: z.string().optional().nullable(),
  condition: z.string().optional().nullable(),
  status: z.enum(['pending', 'received', 'cancelled']).optional().nullable(),
  remark: z.string().min(1, 'กรุณาระบุหมายเหตุการทำรายการ'),
  created_by: z.string().optional().nullable(),
  created_date: z.string().optional().nullable(),
});

export interface InvoiceVehicle {
  id: number;
  chassis_no: string;
  model_name: string;
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
  selected: boolean;
  isSold?: boolean;
  error?: string;
}
