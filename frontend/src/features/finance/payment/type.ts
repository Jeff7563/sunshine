// ─── Finance Module Types ──────────────────────────────────────────────────────

export type PaymentMethod =
  | 'cash'
  | 'transfer'
  | 'cheque'
  | 'credit_card'
  | 'qr'

export type PaymentStatus = 'pending' | 'completed' | 'cancelled' | 'partial'

export type PaymentDocumentType =
  | 'booking'
  | 'order'
  | 'finance'
  | 'installment'
  | 'agent'

export interface PaymentLine {
  id: number
  pay_item_code: string
  description: string
  contract_no: string
  amount_due: number
  amount_paid: number
  discount: number
  fine_amount: number
  fine_discount: number
  withholding_tax: number
  net: number
}

/** รายการลูกหนี้ค้างชำระ (สอบถามจากแถบเครื่องมือ AR) */
export interface OutstandingDebtItem {
  id: number
  contract_no: string
  sales_type: string
  reference_no: string
  date: string
  pay_item_code: string
  pay_item_name: string
  amount: number
}

/** รายการชำระค่างวดตามใบรับชั่วคราว (Tools > การชำระ) */
export interface InstallmentPaymentListItem {
  id: number
  contract_no: string
  branch: string
  payment_ref_no: string
  payment_date: string
  amount: number
  discount: number
  fine_amount: number
  fine_discount: number
  net_amount: number
  payment_type: string
  cheque_no: string
  receive_branch: string
  f_par: string
  f_pay: number
  l_par: string
  l_pay: number
  cancel_status: string
  cancel_date: string
  record_date: string
  recorded_by: string
}

/** ตารางอัตราภาษีในสัญญา (Tools > VAT) */
export interface ContractVatScheduleItem {
  id: number
  installment_no: number
  due_date: string
  total_amount: number
  vat_percent: number
  base_amount: number
  vat_amount: number
  paid_amount: number
}

/** รายละเอียดการค้างชำระตามสัญญา (Tools > ยอดค้าง) */
export interface ContractOutstandingDetail {
  contract_no: string
  contract_date: string
  selling_price: number
  down_payment: number
  outstanding_down: number
  paid_amount: number
  remaining_debt: number
  contract_status: string
  outstanding_installment_amount: number
  outstanding_installment_from: string
  outstanding_installment_to: string
  outstanding_installment_count: string
  this_month_installment: number
  total_due: number
  outstanding_penalty: number
  other_outstanding_debt: number
  license_plate: string
  last_payment_date: string
  license_expiry_date: string
}

/** รายการใบกำกับภาษีต่อรายการชำระ (Tools > ใบกำกับ) */
export interface PaymentTaxInvoiceLine {
  id: number
  line_no: number
  pay_item_code: string
  description: string
  amount: number
  base_amount: number
  vat_amount: number
  total_amount: number
  invoice_no: string
  invoice_date: string
  print_flag: boolean
}

export interface PaymentFormData {
  payment_ref_no: string
  document_no: string
  document_type: PaymentDocumentType
  payment_date: string
  branch_id: string
  branch_code: string
  branch_name: string
  customer_id: string
  customer_name: string
  prefix: string
  first_name: string
  last_name: string
  payment_method: PaymentMethod
  payment_method_code: string
  payment_method_name: string
  amount_due: number
  amount_paid: number
  amount_change: number
  cheque_no: string
  cheque_bank: string
  cheque_bank_code: string
  cheque_date: string
  cheque_bank_branch: string
  transfer_ref: string
  card_ref: string
  receipt_no: string
  receipt_date: string
  invoice_no: string
  invoice_date: string
  cashier_code: string
  remark: string
  withholding_tax: number
  payment_lines: PaymentLine[]
}

export interface PaymentItem {
  id: number
  payment_ref_no: string
  document_no: string
  document_type: PaymentDocumentType
  payment_date: string
  branch_id: number
  branch_code: string
  branch_name: string
  customer_id: string
  customer_name: string
  prefix: string
  first_name: string
  last_name: string
  payment_method: PaymentMethod
  payment_method_code: string
  payment_method_name: string
  amount_due: number
  amount_paid: number
  amount_change: number
  cheque_no: string
  cheque_bank: string
  cheque_bank_code: string
  cheque_date: string
  cheque_bank_branch: string
  transfer_ref: string
  card_ref: string
  receipt_no: string
  receipt_date: string
  invoice_no: string
  invoice_date: string
  cashier_code: string
  remark: string
  withholding_tax: number
  status: PaymentStatus
  created_at?: string
  created_by?: string
  grand_total?: number
  payment_lines: PaymentLine[]
}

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

export const createEmptyPaymentLine = (): Omit<PaymentLine, 'id'> => ({
  pay_item_code: '',
  description: '',
  contract_no: '',
  amount_due: 0,
  amount_paid: 0,
  discount: 0,
  fine_amount: 0,
  fine_discount: 0,
  withholding_tax: 0,
  net: 0,
})

export const createEmptyPaymentForm = (): PaymentFormData => ({
  payment_ref_no: '',
  document_no: '',
  document_type: 'installment',
  payment_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: '',
  branch_code: '',
  branch_name: '',
  customer_id: '',
  customer_name: '',
  prefix: '',
  first_name: '',
  last_name: '',
  payment_method: 'cash',
  payment_method_code: '01',
  payment_method_name: 'เงินสด',
  amount_due: 0,
  amount_paid: 0,
  amount_change: 0,
  cheque_no: '',
  cheque_bank: '',
  cheque_bank_code: '',
  cheque_date: '',
  cheque_bank_branch: '',
  transfer_ref: '',
  card_ref: '',
  receipt_no: '',
  receipt_date: new Date().toISOString().split('T')[0] ?? '',
  invoice_no: '',
  invoice_date: new Date().toISOString().split('T')[0] ?? '',
  cashier_code: '',
  remark: '',
  withholding_tax: 0,
  payment_lines: [],
})
