import { z } from 'zod';
import {
  optionalEmail,
  optionalPhoneNumber,
  optionalTaxId,
  requiredEmail,
  requiredPhoneNumber,
} from './fields';
import { requiredText } from './fields';

export const companyProfileSchema = z.object({
  company_name: z.string().min(1, 'กรุณาระบุชื่อบริษัท'),
  phone_number: requiredPhoneNumber,
  address_line: z.string().optional(),
  tax_id: optionalTaxId,
  email: requiredEmail,
  is_active: z.boolean(),
});
export type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;

export const insuranceCompanySchema = z.object({
  insurverse_company_code: z.string().min(1, 'กรุณาระบุรหัสบริษัท'),
  insurverse_company_name: z.string().min(1, 'กรุณาระบุชื่อบริษัท'),
  insurverse_address_line1: z.string().optional(),
  insurverse_address_line2: z.string().optional(),
  insurverse_phone_number1: optionalPhoneNumber,
  insurverse_phone_number2: optionalPhoneNumber,
  insurverse_tax_id: optionalTaxId,
  insurverse_organization_type: z.string().min(1, 'กรุณาระบุประเภทองค์กร'),
  insurverse_branch_no: z.string().optional(),
  insurverse_commission_compulsory_pct: z.number().optional(),
  insurverse_commission_insurance_pct: z.number().optional(),
  insurverse_commission_insurance_sales_pct: z.number().optional(),
  insurverse_commission_compulsory_sales_pct: z.number().optional(),
  insurverse_remark: z.string().optional(),
  insurverse_is_active: z.boolean(),
});
export type InsuranceCompanyFormData = z.infer<typeof insuranceCompanySchema>;

export const financeCompanySchema = z.object({
  financeCode: z.string().min(1, 'กรุณาระบุรหัสไฟแนนซ์'),
  financeName: z.string().min(1, 'กรุณาระบุชื่อไฟแนนซ์'),
  address1: z.string().optional(),
  address2: z.string().optional(),
  phone: requiredPhoneNumber,
  email: requiredEmail,
  financeCommission: z.number().optional(),
  compulsoryInsuranceCommission: z.number().optional(),
  salesStaffCommission: z.number().optional(),
  compulsoryInsuranceSalesStaffCommission: z.number().optional(),
  debtorAccountCode: z.string().optional(),
  taxId: optionalTaxId,
  organizationType: z.string().min(1, 'กรุณาระบุประเภทองค์กร'),
  branch: z.string().optional(),
  commissionCalculationMethod: z.enum(['installment-years', 'fix-years']),
  fixYears: z.number().optional(),
  isActive: z.boolean(),
});
export type FinanceCompanyFormData = z.infer<typeof financeCompanySchema>;

export const customerGroupSchema = z.object({
  group_code: z.string().min(1, 'กรุณาระบุรหัสกลุ่ม'),
  group_name: z.string().min(1, 'กรุณาระบุชื่อกลุ่ม'),
  discount: z
    .number()
    .finite('ส่วนลดต้องเป็นตัวเลข')
    .min(0, 'ส่วนลดต้องไม่ต่ำกว่า 0')
    .max(100, 'ส่วนลดต้องไม่เกิน 100')
    .optional(),
  is_active: z.boolean(),
});
export type CustomerGroupFormData = z.infer<typeof customerGroupSchema>;

export const vatTypeSchema = z.object({
  code: z.string().trim().min(1, 'กรุณาระบุรหัสประเภท VAT'),
  name: z.string().trim().min(1, 'กรุณาระบุชื่อประเภท VAT'),
  is_active: z.boolean(),
});
export type VatTypeFormData = z.infer<typeof vatTypeSchema>;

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
});
export type VendorCompanyFormData = z.infer<typeof vendorCompanySchema>;

export const companyPrefixSchema = z.object({
  prefix_name: requiredText('กรุณาระบุชื่อคำนำหน้า'),
});
export type CompanyPrefixFormData = z.infer<typeof companyPrefixSchema>;
