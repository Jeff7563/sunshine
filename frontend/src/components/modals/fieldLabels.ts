import { BK_FIELD_LABELS } from '@/regionAPI/bk/labels';
import { INS_FIELD_LABELS } from '@/regionAPI/ins/labels';
import { OG_FIELD_LABELS } from '@/regionAPI/og/labels';
import { PD_FIELD_LABELS } from '@/regionAPI/pd/labels';

// field ที่ใช้ร่วมกันหลายโดเมน ไม่มีเจ้าของชัดเจนพอจะไปอยู่ regionAPI ตัวไหน
const COMMON_FIELD_LABELS: Record<string, string> = {
  name: 'ชื่อ / รายละเอียด',
  code: 'รหัสโค้ด',
  remark: 'หมายเหตุ',
  notes: 'หมายเหตุ',
  description: 'รายละเอียด',
  is_active: 'สถานะการใช้งาน (Active)',
  phone: 'เบอร์โทรศัพท์',
  email: 'E-mail',
  address: 'ที่อยู่',
  branch: 'สาขา',
};

// ConfirmSubmitModal ได้ formData มาเป็นก้อนเดียว ไม่รู้ว่ามาจากโดเมนไหน
// เลยต้องรวมคำแปลทุกโดเมนไว้ให้ค้นทีเดียว — แต่ละโดเมนยังคงถือคำแปลของตัวเอง
// อยู่ที่ regionAPI/{prefix}/labels.ts เพิ่ม field ใหม่ให้ไปเพิ่มที่โดเมนนั้น
export const FIELD_TRANSLATIONS: Record<string, string> = {
  ...COMMON_FIELD_LABELS,
  ...PD_FIELD_LABELS,
  ...OG_FIELD_LABELS,
  ...BK_FIELD_LABELS,
  ...INS_FIELD_LABELS,
};
