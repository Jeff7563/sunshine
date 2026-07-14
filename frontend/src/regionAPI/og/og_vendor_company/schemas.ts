import { z } from 'zod';
import { optionalEmail, optionalTaxId, requiredPhoneNumber } from '@/utils/schemas/fields';

export const vendorCompanySchema = z.object({
  vendor_name: z.string().min(1, 'กรุณาระบุชื่อเจ้าหนี้/บริษัท'),
  address: z.string().optional(),
  phone_no: requiredPhoneNumber,
  email: optionalEmail,
  credit_term_days: z.number().optional(),
  // code มาจากตาราง og_vendor_types ใน DB — อย่า enum ค่าตายตัวไว้
  // ไม่งั้นเพิ่มประเภทใหม่ใน DB แล้วฟอร์มจะตีตกก่อนถึง backend
  vendor_type: z.string().min(1, 'กรุณาระบุประเภทผู้จำหน่าย'),
  account_code: z.string().optional(),
  customer_ref_id: z.number().optional().nullable(),
  tax_id: optionalTaxId,
  org_type: z.string().min(1, 'กรุณาระบุประเภทองค์กร'),
  branch_no: z.string().optional(),
  default_payment_method: z.string().min(1, 'กรุณาระบุวิธีการชำระเงินหลัก'),
  remark: z.string().optional(),
  is_active: z.boolean(),
  og_vendor_company_types_ids: z.array(z.number()).optional(),
  prefix_id: z.number().optional().nullable(),
  bank_id: z.number().optional().nullable(),
  bank_account_no: z.string().optional().nullable(),
  bank_account_name: z.string().optional().nullable(),
  bank_branch: z.string().optional().nullable(),
});
export type VendorCompanyFormData = z.infer<typeof vendorCompanySchema>;
