import type { AuditFieldChange, AuditActionLog } from '../types';

/**
 * มาตรฐานชื่อฟิลด์ภาษาไทยสำหรับ Audit Log
 */
const FIELD_LABELS: Record<string, string> = {
  chassis_no: 'เลขตัวถัง',
  engine_no: 'เลขเครื่อง',
  color: 'สีรถ',
  brand: 'ยี่ห้อ',
  model_desc: 'รุ่นรถ',
  license_plate: 'เลขทะเบียน',
  tax_invoice_no: 'เลขที่ใบกำกับ',
  receive_date: 'วันที่รับเข้า',
  warehouse_id: 'คลังสินค้า',
  grade_in: 'เกรดรถ (เข้า)',
  grade_out: 'เกรดรถ (ออก)',
  sale_type: 'ประเภทการขาย',
  remark: 'หมายเหตุ',
  audit_remark: 'เหตุผลการแก้ไข',
};

/**
 * Requirement #49: เปรียบเทียบความแตกต่างของข้อมูลเพื่อสร้าง Audit Log
 */
// ⚠️ [NOTE P0] ใช้ Record<string, unknown> ไม่ได้เพราะต้องรองรับ object หลายรูปแบบจากทุก module
// ไว้เป็น `any` ชั่วคราว (eslint-disable-next-line สำหรับจัดการ warning)
export const trackChanges = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  original: Record<string, any>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updated: Record<string, any>,
  fieldsToTrack: string[]
): AuditFieldChange[] => {
  const changes: AuditFieldChange[] = [];

  fieldsToTrack.forEach(field => {
    const oldValue = original[field] ?? null;
    const newValue = updated[field] ?? null;

    // เช็คว่ามีการเปลี่ยนแปลงจริงหรือไม่ (รองรับทั้ง string, number, null)
    if (String(oldValue) !== String(newValue)) {
      changes.push({
        field_name: field,
        field_label: FIELD_LABELS[field] || field,
        old_value: oldValue !== null ? String(oldValue) : 'ว่าง',
        new_value: newValue !== null ? String(newValue) : 'ว่าง',
      });
    }
  });

  return changes;
};

/**
 * สร้าง Object สำหรับ Audit Action Log
 */
export const createAuditEntry = (
  params: Omit<AuditActionLog, 'log_id' | 'performed_at'>
): AuditActionLog => {
  return {
    ...params,
    // ✅ [FIXED P0] เปลี่ยน substr() เป็น substring() เพราะ substr() ถูก deprecated ใน ES2015+
    log_id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    performed_at: new Date().toISOString(),
  };
};

/**
 * ล้างข้อมูล Audit Logs ทั้งหมดจาก localStorage
 */
export const clearAuditLogs = (): void => {
  try {
    localStorage.removeItem('audit_logs');
    console.log('[AuditLogger] Audit logs cleared successfully');
  } catch (error) {
    console.error('[AuditLogger] Failed to clear audit logs:', error);
  }
};

/**
 * ดึงข้อมูล Audit Logs ทั้งหมดจาก localStorage
 */
export const getAuditLogs = (): AuditActionLog[] => {
  try {
    const logs = localStorage.getItem('audit_logs');
    return logs ? JSON.parse(logs) : [];
  } catch (error) {
    console.error('[AuditLogger] Failed to get audit logs:', error);
    return [];
  }
};
