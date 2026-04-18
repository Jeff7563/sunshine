import type { PermissionFlags } from './types';

/**
 * รายการคอลัมน์สิทธิ์ทั้งหมดที่ใช้ในระบบ
 * ประกอบด้วย key (ชื่อใน database), label (ชื่อแสดงแบบเต็ม), short (ชื่อแสดงแบบย่อ)
 */
export const permissionColumns: Array<{
  key: keyof PermissionFlags;
  label: string;
  short: string;
}> = [
  { key: 'can_view', label: 'ดูข้อมูล', short: 'ดู' },
  { key: 'can_create', label: 'เพิ่ม', short: 'เพิ่ม' },
  { key: 'can_update', label: 'แก้ไข', short: 'แก้' },
  { key: 'can_delete', label: 'ลบ', short: 'ลบ' },
  { key: 'can_export', label: 'ส่งออก', short: 'ส่งออก' },
  { key: 'can_print', label: 'พิมพ์', short: 'พิมพ์' },
  { key: 'can_approve', label: 'อนุมัติ', short: 'อนุมัติ' },
];

/**
 * ฟังก์ชันสร้างค่าเริ่มต้นสำหรับ PermissionFlags (ทุกสิทธิ์เป็น false)
 * ใช้เมื่อต้องการ reset หรือสร้างสิทธิ์ใหม่
 */
export const emptyPermissionFlags = (): PermissionFlags => ({
  can_view: false,
  can_create: false,
  can_update: false,
  can_delete: false,
  can_export: false,
  can_print: false,
  can_approve: false,
});