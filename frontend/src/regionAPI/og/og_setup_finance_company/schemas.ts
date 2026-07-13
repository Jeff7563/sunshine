import { z } from 'zod';
import { optionalTaxId, requiredEmail, requiredPhoneNumber } from '@/utils/schemas/fields';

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
