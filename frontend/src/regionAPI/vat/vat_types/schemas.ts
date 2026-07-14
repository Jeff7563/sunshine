import { z } from 'zod';

export const vatTypeSchema = z.object({
  code: z.string().trim().min(1, 'กรุณาระบุรหัสประเภท VAT'),
  name: z.string().trim().min(1, 'กรุณาระบุชื่อประเภท VAT'),
  is_active: z.boolean(),
});
export type VatTypeFormData = z.infer<typeof vatTypeSchema>;
