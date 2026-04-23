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
  { key: 'can_create', label: 'เพิ่มข้อมูล', short: 'เพิ่ม' },
  { key: 'can_update', label: 'แก้ไขข้อมูล', short: 'แก้' },
  { key: 'can_cancel', label: 'ยกเลิกข้อมูล', short: 'ยกเลิก' },
  { key: 'can_export', label: 'เครื่องมือ/Export', short: 'Tool' },
  { key: 'can_print', label: 'พิมพ์ข้อมูล', short: 'พิมพ์' },
];

/**
 * ฟังก์ชันสร้างค่าเริ่มต้นสำหรับ PermissionFlags (ทุกสิทธิ์เป็น false)
 * ใช้เมื่อต้องการ reset หรือสร้างสิทธิ์ใหม่
 */
export const emptyPermissionFlags = (): PermissionFlags => ({
  can_view: false,
  can_create: false,
  can_update: false,
  can_cancel: false,
  can_export: false,
  can_print: false,
});