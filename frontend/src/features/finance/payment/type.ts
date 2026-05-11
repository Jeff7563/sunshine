// ─── Finance Module Types ──────────────────────────────────────────────────────

// ─── Payment (บันทึกการรับชำระ) ────────────────────────────────────────────────

export type PaymentMethod =
  | 'cash'        // เงินสด
  | 'transfer'    // โอนเงิน
  | 'cheque'      // เช็ค
  | 'credit_card' // บัตรเครดิต
  | 'qr'          // QR Code

export type PaymentStatus = 'pending' | 'completed' | 'cancelled' | 'partial'

export type PaymentDocumentType =
  | 'booking'      // ใบจอง
  | 'order'        // ใบขายสด
  | 'finance'      // ขายไฟแนนซ์
  | 'installment'  // เช่าซื้อ
  | 'agent'        // ขายส่งเอเย่นต์

export interface PaymentItem {
  id: number
  payment_ref_no: string       // เลขที่อ้างอิงการรับชำระ
  document_no: string          // เลขที่เอกสารต้นทาง (เช่น booking_code)
  document_type: PaymentDocumentType
  payment_date: string         // วันที่รับชำระ
  branch_id: number
  customer_id: string
  prefix: string
  first_name: string
  last_name: string
  amount_due: number           // ยอดที่ต้องชำระ
  amount_paid: number          // ยอดที่ชำระจริง
  amount_change: number        // เงินทอน
  payment_method: PaymentMethod
  cheque_no?: string           // เลขที่เช็ค (ถ้าชำระด้วยเช็ค)
  cheque_bank?: string         // ธนาคาร
  cheque_date?: string         // วันที่เช็ค
  transfer_ref?: string        // เลขอ้างอิงการโอน
  card_ref?: string            // เลขอ้างอิงบัตร
  receipt_no: string           // เลขที่ใบเสร็จ
  cashier_code: string         // รหัสแคชเชียร์
  remark: string
  status: PaymentStatus
  created_at?: string
  created_by?: string
  // computed
  grand_total?: number
  // 
  withholding_tax?: number
  cheque_bank_branch?: string

}

export interface PaymentFormData {
  payment_ref_no: string
  document_no: string
  document_type: PaymentDocumentType
  payment_date: string
  branch_id: string
  customer_id: string
  prefix: string
  first_name: string
  last_name: string
  amount_due: number
  amount_paid: number
  amount_change: number
  payment_method: PaymentMethod
  cheque_no: string
  cheque_bank: string
  cheque_date: string
  transfer_ref: string
  card_ref: string
  receipt_no: string
  cashier_code: string
  remark: string
  // payment breakdown lines
  payment_lines: PaymentLine[]
  //
  withholding_tax: number
  cheque_bank_branch: string
}

export interface PaymentLine {
  id: number
  description: string   // รายละเอียด
  amount_due: number    // ยอดค้างชำระ
  amount_paid: number   // ยอดชำระ
  discount: number      // ส่วนลด
  net: number           // ยอดสุทธิ
}

// ─── Finance Layout Nav ─────────────────────────────────────────────────────────

export interface FinanceSubMenuItem {
  path?: string
  label: string
  children?: FinanceSubMenuItem[]
}

export interface FinanceNavMenuItem {
  id: string
  label: string
  iconName: string
  children?: FinanceSubMenuItem[]
  path?: string
}