import type { ARSetupFormData } from './schemas';

/** รายการตั้งลูกหนี้ที่บันทึกแล้ว (list / table row) */
export interface BkAccountReceivableRecord {
  id: number;
  branch_code: string;
  sales_type: string;
  contract_no?: string;
  customer_code: string;
  payment_for?: string;
  ref_deposit_no?: string;
  reason_credit_note?: string;
  ar_date: string;
  due_date: string;
  chassis_no?: string;
  customer_name: string;
  details?: string;
  remark?: string;
  amount: number;
  doc_no?: string;
  doc_type: '1' | '2' | '3';
  sale_category: '1' | '2';
  ref_doc_no?: string;
  tax_inv_no?: string;
  tax_inv_date?: string;
  tax_rate?: number;
  amount_before_tax?: number;
  vat_amount?: number;
  total_amount_with_tax?: number;
  cn_dn_remark?: string;
}

export type ARSetupRecord = BkAccountReceivableRecord;

export const defaultARFormData: ARSetupFormData = {
  branch_code: '',
  sales_type: '',
  contract_no: '',
  customer_code: '',
  payment_for: '',
  ref_deposit_no: '',
  reason_credit_note: '',
  ar_date: new Date().toISOString().slice(0, 10),
  due_date: new Date().toISOString().slice(0, 10),
  chassis_no: '',
  customer_name: '',
  details: '',
  remark: '',
  amount: 0,
  doc_no: '',
  doc_type: '1',
  sale_category: '1',
  ref_doc_no: '',
  tax_inv_no: '',
  tax_inv_date: '',
  tax_rate: 7,
  amount_before_tax: 0,
  vat_amount: 0,
  total_amount_with_tax: 0,
  cn_dn_remark: '',
};
