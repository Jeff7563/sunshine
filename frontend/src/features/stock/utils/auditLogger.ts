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
export const trackChanges = (
  original: Record<string, any>,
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
    log_id: `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    performed_at: new Date().toISOString(),
  };
};
