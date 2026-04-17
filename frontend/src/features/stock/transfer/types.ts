// === รายการรถที่โอนย้าย ===
export interface TransferVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  color: string;
  cc: number;
  type: string;         // เช่น Automatic, Manual
}

// === เอกสารโอนย้ายสินค้าระหว่างคลัง ===
export interface StockTransferItem {
  id: number;
  transfer_code: string;          // เลขที่โอนย้าย
  transfer_date: string;
  from_branch_id: number;
  from_branch_name: string;
  from_warehouse_id: number;
  from_warehouse_name: string;
  to_branch_id: number;
  to_branch_name: string;
  to_warehouse_id: number;
  to_warehouse_name: string;
  approver: string;               // ผู้อนุมัติ
  vehicles: TransferVehicleItem[];
  status: 'pending' | 'completed' | 'cancelled';
  note?: string;
}

// === ฟอร์มโอนย้าย ===
export interface StockTransferFormData {
  transfer_code: string;
  transfer_date: string;
  from_branch_id: number;
  from_warehouse_id: number;
  to_branch_id: number;
  to_warehouse_id: number;
  approver: string;
  status: 'pending' | 'completed' | 'cancelled';
  note: string;
}

export interface TransferVehicleFormData {
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  color: string;
  cc: number;
  type: string;
}
