import { z } from 'zod';
import { DIGITS_ONLY_REGEX, requiredEmail, requiredPhoneNumber } from './fields';

export const userFormSchema = z.object({
  citizenId: z
    .string()
    .min(1, 'กรุณาระบุเลขบัตรประชาชน')
    .max(13, 'เลขบัตรประชาชนต้องไม่เกิน 13 หลัก')
    .regex(DIGITS_ONLY_REGEX, 'กรอกได้แค่ตัวเลขเท่านั้น'),
  phoneNumber: requiredPhoneNumber,
  taxId: z
    .string()
    .min(1, 'กรุณาระบุเลขประจำตัวผู้เสียภาษี')
    .regex(DIGITS_ONLY_REGEX, 'กรอกได้แค่ตัวเลขเท่านั้น'),
  email: requiredEmail,
});

export type UserFormData = z.infer<typeof userFormSchema>;
