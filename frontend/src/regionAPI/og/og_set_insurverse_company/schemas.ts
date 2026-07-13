import { z } from 'zod';
import { optionalPhoneNumber, optionalTaxId } from '@/utils/schemas/fields';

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
