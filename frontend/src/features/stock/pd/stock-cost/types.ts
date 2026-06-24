// === รายการรถในเอกสารต้นทุน ===
export interface CostVehicleItem {
  id: number;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model_desc: string;
  variant: string;
  product_type: string;
  color: string;
  cc: number;
  quantity: number;
  cost_price: number;        // ราคาต้นทุน (ก่อน VAT)
  sell_price_vat: number;    // ราคาขายรวม VAT
  registration_date?: string;
  manufacture_year?: number;
}

// === เอกสารบันทึกต้นทุน ===
export interface StockCostItem {
  id: number;
  cost_code: string;               // เลขที่เอกสาร (Generated)
  receive_ref_no: string;          // อ้างอิงเลขใบรับสินค้า (DB: receive_ref_no)
  record_date: string;              // วันที่ทำรายการ (DB: record_date)
  branch_id: number;
  branch_name: string;
  supplier_id: string;             // แหล่งที่มาของรถ (DB: supplier_id / รหัสเจ้าหนี้)
  creditor_name: string;
  receiver_id: string;             // พนักงานรับสินค้า (DB: receiver_id)
  delivery_no: string;              // เลขที่ใบส่งสินค้า
  delivery_date: string;            // วันที่ส่งของ
  payment_type: 1 | 2;             // ประเภทการขาย 1=เงินสด, 2=เครดิต
  credit_days: number;              // จำนวนวันเครดิต
  due_date: string;                 // วันที่ครบกำหนดชำระ
  tax_invoice_no: string;           // เลขที่ใบกำกับภาษี
  tax_invoice_date: string;         // วันที่ใบกำกับภาษี
  tax_received_date: string;        // วันที่รับใบกำกับภาษี
  vehicles: CostVehicleItem[];
  amount_before_tax: number;        // ราคาก่อนภาษี (DB: amount_before_tax)
  vat_rate: number;                 // อัตราภาษี 7, 0
  vat_amount: number;               // ภาษี (DB: vat_amount)
  total_amount_inc_tax: number;     // ราคาต้นทุนรวมภาษี (DB: total_amount_inc_tax)
  status: 'recorded' | 'pending' | 'cancelled';
  note: string;
  cost_type?: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
  invoice_issuer_name?: string;
}

// === ฟอร์มบันทึกต้นทุน ===
export interface StockCostFormData {
  cost_code: string;
  receive_ref_no: string;
  record_date: string;
  branch_id: number;
  supplier_id: string;
  creditor_name: string;
  receiver_id: string;
  delivery_no: string;
  delivery_date: string;
  payment_type: 1 | 2;
  credit_days: number;
  due_date: string;
  tax_invoice_no: string;
  tax_invoice_date: string;
  tax_received_date: string;
  vat_rate: number;
  status: 'recorded' | 'pending' | 'cancelled';
  note: string;
  amount_before_tax: number;
  vat_amount: number;
  total_amount_inc_tax: number;
  cost_type?: string;
  created_by?: string;
  created_date?: string;
  cancel_reason?: string;
  cancelled_by?: string;
  cancelled_date?: string;
  invoice_issuer_name?: string;
}

export interface CostVehicleFormData {
  chassis_no: string;
  engine_no: string;
  brand: string;
  model_desc: string;
  variant: string;
  product_type: string;
  color: string;
  cc: number;
  quantity: number;
  cost_price: number;
  sell_price_vat: number;
  registration_date?: string;
  manufacture_year?: number;
}

// === ฟิลเตอร์รายงานภาษีซื้อ ===
export interface PurchaseTaxReportFilter {
  branch_id: number;
  creditor_code: string;
  date_from: string;
  date_to: string;
  sort_by: 'tax_invoice_date' | 'tax_receive_date' | 'creditor_code' | 'tax_invoice_no';
  tax_type: 'normal' | 'additional' | 'all';
  report_type: 'all' | 'creditor_other' | 'vehicle' | 'debit_note' | 'clearance';
  autoExport?: boolean;
}
