import { z } from 'zod';

export const arSetupSchema = z.object({
  id: z.number().optional(),
  branch_code: z.string().min(1, 'กรุณาระบุสาขา'),
  sales_type: z.string().min(1, 'กรุณาระบุประเภทการขาย'),
  contract_no: z.string().optional(),
  customer_code: z.string().min(1, 'กรุณาระบุรหัสลูกค้า'),
  payment_for: z.string().optional(),
  ref_deposit_no: z.string().optional(),
  reason_credit_note: z.string().optional(),
  ar_date: z.string().min(1, 'กรุณาระบุวันที่ตั้งหนี้'),
  due_date: z.string().min(1, 'กรุณาระบุวันครบกำหนดชำระ'),
  chassis_no: z.string().optional(),
  customer_name: z.string().min(1, 'กรุณาระบุชื่อ-นามสกุล'),
  details: z.string().optional(),
  remark: z.string().optional(),
  amount: z.number().min(0, 'จำนวนเงินต้องไม่ติดลบ'),
  doc_no: z.string().optional(),
  doc_type: z.enum(['1', '2', '3']),
  sale_category: z.enum(['1', '2']),
  ref_doc_no: z.string().optional(),
  tax_inv_no: z.string().optional(),
  tax_inv_date: z.string().optional(),
  tax_rate: z.number().optional(),
  amount_before_tax: z.number().optional(),
  vat_amount: z.number().optional(),
  total_amount_with_tax: z.number().optional(),
  cn_dn_remark: z.string().optional(),
});

export type ARSetupFormData = z.infer<typeof arSetupSchema>;
