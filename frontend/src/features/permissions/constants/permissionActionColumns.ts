export const PERMISSION_ACTION_COLUMNS = [
  { actionCode: 'VIEW', field: 'can_view', label: 'ดู' },
  { actionCode: 'CREATE', field: 'can_create', label: 'เพิ่ม' },
  { actionCode: 'UPDATE', field: 'can_update', label: 'แก้ไข' },
  { actionCode: 'CANCEL', field: 'can_cancel', label: 'ยกเลิก' },
  { actionCode: 'EXPORT', field: 'can_export', label: 'Export' },
  { actionCode: 'PRINT', field: 'can_print', label: 'พิมพ์' },
] as const;
