// === รายการรถในเอกสารต้นทุน ===
export interface CostVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  variant: string;
  product_type: string;
  color: string;
  cc: number;
  quantity: number;
  cost_price: number;        // ราคาต้นทุน (ก่อน VAT)
  sell_price_vat: number;    // ราคาขายรวม VAT
}

// === เอกสารบันทึกต้นทุน ===
export interface StockCostItem {
  id: number;
  cost_code: string;          // เลขที่เอกสาร
  receive_code: string;       // เลขที่ใบรับอ้างอิง
  cost_date: string;          // วันที่เอกสาร
  branch_id: number;
  branch_name: string;
  creditor_code: string;
  creditor_name: string;
  receiver_code: string;            // พนักงานรับสินค้า
  payment_type: 'cash' | 'credit';  // ประเภทการชำระ
  credit_days: number;              // จำนวนวันเครดิต
  tax_invoice_no: string;           // เลขที่ใบกำกับภาษี
  tax_invoice_date: string;         // วันที่ใบกำกับภาษี
  tax_receive_date: string;         // วันที่รับใบกำกับภาษี
  vehicles: CostVehicleItem[];
  goods_value: number;              // มูลค่าสินค้า (ก่อน VAT)
  vat_rate: number;                 // อัตราภาษี (เช่น 7)
  vat_amount: number;               // ภาษีมูลค่าเพิ่ม
  net_total: number;                // รวมมูลค่าสุทธิ
  status: 'recorded' | 'pending' | 'cancelled';
  note?: string;
}

// === ฟอร์มบันทึกต้นทุน ===
export interface StockCostFormData {
  cost_code: string;
  receive_code: string;
  cost_date: string;
  branch_id: number;
  creditor_code: string;
  creditor_name: string;
  receiver_code: string;   // พนักงานรับสินค้า
  payment_type: 'cash' | 'credit';
  credit_days: number;
  tax_invoice_no: string;
  tax_invoice_date: string;
  tax_receive_date: string;
  vat_rate: number;
  status: 'recorded' | 'pending' | 'cancelled';
  note: string;
}

export interface CostVehicleFormData {
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  variant: string;
  product_type: string;
  color: string;
  cc: number;
  quantity: number;
  cost_price: number;
  sell_price_vat: number;
}

// === ฟิลเตอร์รายงานภาษีซื้อ ===
export interface PurchaseTaxReportFilter {
  branch_id: number;
  creditor_code: string;
  date_from: string;
  date_to: string;
  sort_by: 'tax_invoice_date' | 'tax_receive_date' | 'creditor_code' | 'tax_invoice_no';
  tax_type: 'normal' | 'additional' | 'all';
  report_type: 'all' | 'creditor_other' | 'vehicle' | 'debit_note' | 'credit_note';
}
