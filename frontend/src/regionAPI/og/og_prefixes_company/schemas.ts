import { z } from 'zod';
import { requiredText } from '@/utils/schemas/fields';

export const companyPrefixSchema = z.object({
  prefix_name: requiredText('กรุณาระบุชื่อคำนำหน้า'),
});
export type CompanyPrefixFormData = z.infer<typeof companyPrefixSchema>;
