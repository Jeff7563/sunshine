// === รายการเลขถัง (Tab รายการเลขถัง) ===
export interface ReceiveVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  key_no: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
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
  storage_location: string;
  sell_price_vat: number;
  note?: string;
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
  status: 'pending' | 'received' | 'cancelled';
  note?: string;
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
  status: 'pending' | 'received' | 'cancelled';
  note: string;
}

// === ฟอร์ม Tab รายการเลขถัง ===
export interface ReceiveVehicleFormData {
  chassis_no: string;
  engine_no: string;
  key_no: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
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
  storage_location: string;
  sell_price_vat: number;
  note: string;
}
