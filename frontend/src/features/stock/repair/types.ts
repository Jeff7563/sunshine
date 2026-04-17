// === รายการซ่อม ===
export interface RepairLineItem {
  id: number;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

// === เอกสารบันทึกต้นทุนค่าซ่อมรถ ===
export interface StockRepairItem {
  id: number;
  repair_code: string;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  color: string;
  employee_code: string;    // รหัสพนักงานที่ทำ
  mechanic_code: string;    // รหัสช่างซ่อม
  repair_date: string;
  repair_items: RepairLineItem[];
  total_cost: number;
  status: 'pending' | 'in_progress' | 'completed';
  note?: string;
}

export interface StockRepairFormData {
  repair_code: string;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  color: string;
  employee_code: string;
  mechanic_code: string;
  repair_date: string;
  status: 'pending' | 'in_progress' | 'completed';
  note: string;
}

export interface RepairLineFormData {
  description: string;
  quantity: number;
  unit_price: number;
}
