import { z } from "zod";

export const ARSetupSchema = z.object({
  id: z.number().optional(),
  branch_code: z.string().min(1, "กรุณาระบุสาขา"),
  sales_type: z.string().min(1, "กรุณาระบุประเภทการขาย"),
  contract_no: z.string().optional(),
  customer_code: z.string().min(1, "กรุณาระบุรหัสลูกค้า"),
  payment_for: z.string().optional(),
  ref_deposit_no: z.string().optional(),
  reason_credit_note: z.string().optional(),
  
  ar_date: z.string().min(1, "กรุณาระบุวันที่ตั้งหนี้"),
  due_date: z.string().min(1, "กรุณาระบุวันครบกำหนดชำระ"),
  chassis_no: z.string().optional(),
  customer_name: z.string().min(1, "กรุณาระบุชื่อ-นามสกุล"),
  details: z.string().optional(),
  amount: z.number().min(0, "จำนวนเงินต้องไม่ติดลบ"),
  doc_no: z.string().optional(),

  doc_type: z.enum(["1", "2", "3"]), // 1: ใบแจ้งหนี้, 2: ใบลดหนี้, 3: ใบเพิ่มหนี้
  sale_category: z.enum(["1", "2"]), // 1: สินค้า(ออกใบกำกับทันที), 2: บริการ(ออกใบกำกับเมื่อรับเงิน)

  // สำหรับกรณีเป็นใบลดหนี้/เพิ่มหนี้ (Optional)
  ref_doc_no: z.string().optional(),
  tax_inv_no: z.string().optional(),
  tax_inv_date: z.string().optional(),
  tax_rate: z.number().optional(),
  amount_before_tax: z.number().optional(),
  vat_amount: z.number().optional(),
  total_amount_with_tax: z.number().optional(),
});

export type ARSetupFormData = z.infer<typeof ARSetupSchema>;

export const defaultARFormData: ARSetupFormData = {
  branch_code: "",
  sales_type: "",
  contract_no: "",
  customer_code: "",
  payment_for: "",
  ref_deposit_no: "",
  reason_credit_note: "",
  ar_date: new Date().toISOString().slice(0, 10),
  due_date: new Date().toISOString().slice(0, 10),
  chassis_no: "",
  customer_name: "",
  details: "",
  amount: 0,
  doc_no: "",
  doc_type: "1",
  sale_category: "1",
  ref_doc_no: "",
  tax_inv_no: "",
  tax_inv_date: "",
  tax_rate: 7,
  amount_before_tax: 0,
  vat_amount: 0,
  total_amount_with_tax: 0,
};
