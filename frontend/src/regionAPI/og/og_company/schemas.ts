import { z } from 'zod';
import { optionalTaxId, requiredEmail, requiredPhoneNumber } from '@/utils/schemas/fields';

export const companyProfileSchema = z.object({
  company_name: z.string().min(1, 'กรุณาระบุชื่อบริษัท'),
  phone_number: requiredPhoneNumber,
  address_line: z.string().optional(),
  tax_id: optionalTaxId,
  email: requiredEmail,
  is_active: z.boolean(),
});
export type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;
