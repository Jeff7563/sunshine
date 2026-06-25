import type { AuditFieldChange, AuditActionLog } from '@/features/stock/types';
import { auditActionLogAPI } from '@/regionAPI/audit/audit_action_log/api';

/**
 * มาตรฐานชื่อฟิลด์ภาษาไทยสำหรับ Audit Log (หมวดหมู่ Parameters)
 */
const FIELD_LABELS: Record<string, string> = {
  code: 'รหัสข้อมูล',
  name: 'ชื่อ/คำอธิบาย',
  score: 'คะแนนเครดิต',
  is_active: 'สถานะการใช้งาน',
  min_age: 'อายุเริ่มต้น (ปี)',
  max_age: 'อายุสูงสุด (ปี)',
  min_income: 'รายได้เริ่มต้น (บาท)',
  max_income: 'รายได้สูงสุด (บาท)',
  remark: 'หมายเหตุ',
};

// ⚠️ ใช้ Record<string, any> เพื่อรองรับ object หลายรูปแบบจากพารามิเตอร์ต่างๆ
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

// แยก Storage Key ออกมาสำหรับ Parameters โดยเฉพาะ
const PARAMETERS_AUDIT_STORAGE_KEY = 'PARAMETERS_AUDIT_LOGS';

/**
 * สร้าง Object และบันทึก Audit Action Log ลง Storage สำหรับ Parameters
 */
export const createAuditEntry = (
  params: Omit<AuditActionLog, 'log_id' | 'performed_at'>
): AuditActionLog => {
  const newEntry: AuditActionLog = {
    ...params,
    log_id: `PLOG-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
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
    }).catch(err => console.error('Failed to save Parameters Audit Log to DB:', err));

    // 2. LocalStorage Fallback
    const existingLogs = JSON.parse(localStorage.getItem(PARAMETERS_AUDIT_STORAGE_KEY) || '[]');
    const updatedLogs = [newEntry, ...existingLogs].slice(0, 2000);
    localStorage.setItem(PARAMETERS_AUDIT_STORAGE_KEY, JSON.stringify(updatedLogs));
    
    globalThis.dispatchEvent(new CustomEvent('parameters-audit-updated', { detail: newEntry }));
  } catch (error) {
    console.error('Failed to save Parameters Audit Log:', error);
  }

  return newEntry;
};

/**
 * ดึงข้อมูล Audit Logs ของ Parameters ทั้งหมด
 */
export const getParametersAuditLogs = (): AuditActionLog[] => {
  try {
    return JSON.parse(localStorage.getItem(PARAMETERS_AUDIT_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

export const auditLogger = {
  logAction: async (
    action_type: 'CREATE' | 'UPDATE' | 'DELETE' | 'VIEW' | 'PRINT' | 'APPROVE' | 'REJECT',
    module_name: string,
    ref_no: string,
    reason?: string,
    changes?: AuditFieldChange[],
    performed_by?: string
  ) => {
    createAuditEntry({
      action_type: action_type as any,
      module_name,
      ref_no,
      reason: reason || '',
      performed_by: performed_by || 'System User',
      changes: changes || [],
      doc_no: ref_no,
    });
  }
};
