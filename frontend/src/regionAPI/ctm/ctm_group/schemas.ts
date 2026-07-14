import { z } from 'zod';

export const customerGroupSchema = z.object({
  group_code: z.string().min(1, 'กรุณาระบุรหัสกลุ่ม'),
  group_name: z.string().min(1, 'กรุณาระบุชื่อกลุ่ม'),
  discount: z.number().finite('ส่วนลดต้องเป็นตัวเลข').min(0, 'ส่วนลดต้องไม่ต่ำกว่า 0').max(100, 'ส่วนลดต้องไม่เกิน 100').optional(),
  is_active: z.boolean(),
});
export type CustomerGroupFormData = z.infer<typeof customerGroupSchema>;
