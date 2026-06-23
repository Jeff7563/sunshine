export interface RepairCostItem {
  id: number;
  job_no: string;      // เลขที่บันทึกต้นทุนค่าซ่อม
  record_date: string; // วันที่บันทึก
  branch_id: number;   // รหัสสาขา
  staff_id: string;    // รหัสพนักงาน
  vat_rate: number;    // ภาษี (%)
  
  // Vehicle Info
  chassis_no: string;  // หมายเลขตัวถัง
  engine_no: string;   // เลขเครื่อง
  brand: string;       // ยี่ห้อ
  model: string;       // รุ่น
  sub_model: string;   // แบบ (variant)
  color: string;       // สี
  license_plate: string; // ทะเบียน
  manufacture_year?: number; // ปีผลิต
  assessment_date?: string;  // วันที่ประเมิน
  purchase_price?: number;   // ราคารับซื้อ
  vehicle_condition: 'new' | 'used'; // มือใหม่ / มือสอง
  contract_no: string;       // เลขที่สัญญาขาย
  grade?: string;            // เกรด (ขาออก)
  
  // Cost Items (Parts/Labor)
  items: RepairPartItem[];
  
  // Totals
  goods_value: number; // ราคาทุนก่อนภาษี
  vat_amount: number;  // ภาษีมูลค่าเพิ่ม
  net_total: number;   // ราคาทุนรวมภาษี
  
  status: 'pending' | 'recorded' | 'cancelled';
  note?: string;
  created_by?: string;
  created_date?: string;
}

export interface RepairPartItem {
  id: number;
  item_name: string;   // รายการสินค้า/ค่าแรง
  quantity: number;    // จำนวน
  unit_cost: number;   // ราคาทุน/หน่วย
  item_vat: number;    // ภาษีมูลค่าเพิ่ม
  total_inc_vat: number; // ราคารวมภาษี
  ref_job_no?: string; // เลขที่ Job (อ้างอิง)
}

// ✅ [FIXED P0] ลบ 'branch_name' ออกจาก Omit เพราะ RepairCostItem ไม่มีฟิลด์นี้ (ทำให้เกิด TS2344)
export interface RepairCostFormData extends Omit<RepairCostItem, 'id' | 'items' | 'goods_value' | 'vat_amount' | 'net_total'> {
}
