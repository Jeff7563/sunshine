import { z } from 'zod';

export const THAI_CHAR_REGEX = /[ก-ฺเ-๏]/;
export const DIGITS_ONLY_REGEX = /^\d+$/;
export const PASSPORT_NUMBER_REGEX = /^[A-Za-z0-9]+$/;
export const ALIEN_CARD_REGEX = /^(?:\d{13}|[A-Za-z]{1,2}\d{6,8})$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const requiredText = (message: string) => z.string().trim().min(1, message);

export const requiredDigitText = (
  requiredMessage: string,
  invalidMessage: string,
  maxLengthMessage?: string,
  maxLength?: number,
) => {
  let schema = requiredText(requiredMessage).regex(DIGITS_ONLY_REGEX, invalidMessage);

  if (typeof maxLength === 'number' && maxLengthMessage) {
    schema = schema.max(maxLength, maxLengthMessage);
  }

  return schema;
};

export const requiredPhoneNumber = z
  .string()
  .min(1, 'กรุณาระบุเบอร์โทรศัพท์')
  .max(10, 'เบอร์โทรศัพท์ต้องไม่เกิน 10 หลัก')
  .regex(DIGITS_ONLY_REGEX, 'กรอกได้แค่ตัวเลขเท่านั้น')
  .startsWith('0', 'เบอร์โทรศัพท์ต้องเริ่มต้นด้วยเลข 0');

export const optionalPhoneNumber = z
  .string()
  .optional()
  .or(z.literal(''))
  .refine((val) => !val || val === '' || DIGITS_ONLY_REGEX.test(val), 'กรอกได้แค่ตัวเลขเท่านั้น')
  .refine((val) => !val || val === '' || val.length <= 10, 'เบอร์โทรศัพท์ต้องไม่เกิน 10 หลัก')
  .refine((val) => !val || val === '' || val.startsWith('0'), 'เบอร์โทรศัพท์ต้องเริ่มต้นด้วยเลข 0');

export const optionalTaxId = z
  .string()
  .optional()
  .or(z.literal(''))
  .refine((val) => !val || val === '' || DIGITS_ONLY_REGEX.test(val), 'กรอกได้แค่ตัวเลขเท่านั้น');

export const requiredEmail = z
  .string()
  .min(1, 'กรุณาระบุอีเมล')
  .regex(EMAIL_REGEX, 'รูปแบบอีเมลไม่ถูกต้อง')
  .refine((val) => !THAI_CHAR_REGEX.test(val), {
    message: 'อีเมลต้องไม่มีพยัญชนะหรือสระภาษาไทย',
  });

export const optionalEmail = z
  .string()
  .optional()
  .or(z.literal(''))
  .refine((val) => !val || val === '' || EMAIL_REGEX.test(val), 'รูปแบบอีเมลไม่ถูกต้อง')
  .refine((val) => !val || val === '' || !THAI_CHAR_REGEX.test(val), {
    message: 'อีเมลต้องไม่มีพยัญชนะหรือสระภาษาไทย',
  });
