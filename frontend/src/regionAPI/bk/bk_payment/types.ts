export type BkPaymentMethod =
  | 'cash'
  | 'transfer'
  | 'cheque'
  | 'credit_card'
  | 'qr';

export type BkPaymentStatus = 'pending' | 'completed' | 'cancelled' | 'partial';

export type BkPaymentDocumentType =
  | 'booking'
  | 'order'
  | 'finance'
  | 'installment'
  | 'agent';

export interface BkPaymentRecord {
  id: number;
  payment_ref_no: string;
  document_no: string;
  document_type: BkPaymentDocumentType;
  payment_date: string;
  branch_id: number;
  customer_id: string;
  prefix: string;
  first_name: string;
  last_name: string;
  amount_due: number;
  amount_paid: number;
  amount_change: number;
  payment_method: BkPaymentMethod;
  cheque_no?: string;
  cheque_bank?: string;
  cheque_date?: string;
  transfer_ref?: string;
  card_ref?: string;
  receipt_no: string;
  cashier_code: string;
  remark: string;
  status: BkPaymentStatus;
  created_at?: string;
  created_by?: string;
  grand_total?: number;
  withholding_tax?: number;
  cheque_bank_branch?: string;
}

export interface BkPaymentFormData {
  payment_ref_no: string;
  document_no: string;
  document_type: BkPaymentDocumentType;
  payment_date: string;
  branch_id: string;
  customer_id: string;
  prefix: string;
  first_name: string;
  last_name: string;
  amount_due: number;
  amount_paid: number;
  amount_change: number;
  payment_method: BkPaymentMethod;
  cheque_no: string;
  cheque_bank: string;
  cheque_date: string;
  transfer_ref: string;
  card_ref: string;
  receipt_no: string;
  cashier_code: string;
  remark: string;
  payment_lines: BkPaymentLine[];
  withholding_tax: number;
  cheque_bank_branch: string;
}

export interface BkPaymentLine {
  id: number;
  description: string;
  amount_due: number;
  amount_paid: number;
  discount: number;
  net: number;
}

/** backward-compat aliases for finance payment page */
export type PaymentMethod = BkPaymentMethod;
export type PaymentStatus = BkPaymentStatus;
export type PaymentDocumentType = BkPaymentDocumentType;
export type PaymentItem = BkPaymentRecord;
export type PaymentFormData = BkPaymentFormData;
export type PaymentLine = BkPaymentLine;
