import type { StockReceiveFormData, ReceiveVehicleFormData } from '@/regionAPI/st/st_stock_receive/types';

const currentYear = new Date().getFullYear();

export const emptyReceiveForm: StockReceiveFormData = {
  receive_id: '', 
  receive_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 1, 
  supplier_id: '', 
  creditor_name: '',
  delivery_no: '', 
  delivery_date: '', 
  warehouse_id: 0,
  invoice_no: '', 
  invoice_date: '', 
  invoice_issuer_name: '',
  condition: 'รถใหม่',
  source_from: 'พร้อมขาย',
  vehicle_source: '',
  incoming_condition: '',
  outgoing_grade: '',
  status: 'pending', 
  remark: '',
  created_by: 'ผู้ดูแลระบบ',
  created_date: new Date().toISOString().split('T')[0],
};

export const emptyVehicleForm: ReceiveVehicleFormData = {
  chassis_no: '', 
  engine_no: '', 
  license_plate: '', 
  brand: '', 
  model_desc: '', 
  sub_model: '', 
  color: '',
  type_code: '', 
  engine_size: 0, 
  manufacture_year: currentYear, 
  mileage: 0,
  Tax_Expire_Dat: '', 
  location: '',
  sale_price_vat: 0, 
  receive_condition: '', 
  current_status: '', 
  source_from: '',
  vehicle_source: '',
  incoming_condition: '',
  outgoing_grade: '',
  accessories: [],
  remark: '',
  stock_status: 'พร้อมขาย',
  aging_days: 0, 
  created_by: 'ผู้ดูแลระบบ', 
  created_date: new Date().toISOString(),
  cost_before_vat: 0, 
  cost_vat: 0, 
  cost_total: 0,
  repair_before_vat: 0, 
  repair_vat: 0, 
  repair_total: 0,
  total_before_vat: 0, 
  total_vat: 0, 
  total_cost: 0,
  tax_invoice_no: '', 
  tax_invoice_date: '',
  transfer_no: '', 
  transfer_date: '',
  credit_note_no: '', 
  credit_note_date: '',
  product_type: '',
  contract_no: ''
};

export const createReceiveFormWithUser = (userName: string): StockReceiveFormData => ({
  ...emptyReceiveForm,
  created_by: userName
});

export const createVehicleFormWithUser = (userName: string): ReceiveVehicleFormData => ({
  ...emptyVehicleForm,
  created_by: userName
});
