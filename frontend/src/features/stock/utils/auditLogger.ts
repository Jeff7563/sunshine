import type { AuditFieldChange, AuditActionLog } from '../types';
import { auditActionLogAPI } from '@/regionAPI/audit/audit_action_log/api';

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

const AUDIT_STORAGE_KEY = 'SYSTEM_AUDIT_LOGS';

/**
 * สร้าง Object และบันทึก Audit Action Log ลง Storage
 */
export const createAuditEntry = (
  params: Omit<AuditActionLog, 'log_id' | 'performed_at'>
): AuditActionLog => {
  const newEntry: AuditActionLog = {
    ...params,
    log_id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    performed_at: new Date().toISOString(),
  };

  try {
    // 1. Save to Database via API (Fire-and-forget to avoid blocking UI)
    auditActionLogAPI.createActionLog({
      ...newEntry,
      vehicle_id: newEntry.vehicle_id || null,
      reason: newEntry.reason || null,
      changes: newEntry.changes || null,
      doc_no: newEntry.doc_no || null,
    }).catch(err => console.error('Failed to save Audit Log to DB:', err));

    // 2. Also keep in LocalStorage for offline resilience
    const existingLogs = JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
    const updatedLogs = [newEntry, ...existingLogs].slice(0, 2000);
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updatedLogs));
    
    // แจ้งเตือนระบบ Monitor ว่ามี Audit ใหม่ (เผื่อใช้ Real-time ในอนาคต)
    globalThis.dispatchEvent(new CustomEvent('system-audit-updated', { detail: newEntry }));
  } catch (error) {
    console.error('Failed to save Audit Log:', error);
  }

  return newEntry;
};

/**
 * ดึงข้อมูล Audit Logs ทั้งหมด (จาก Local Storage เป็นหลักสำหรับ Fallback, แต่ใช้ API ใน HealthMonitor)
 */
export const getAuditLogs = (): AuditActionLog[] => {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

/**
 * ล้างข้อมูล Audit Logs (Dev Utility)
 */
export const clearAuditLogs = () => {
  localStorage.removeItem(AUDIT_STORAGE_KEY);
  globalThis.dispatchEvent(new CustomEvent('system-audit-updated'));
};
