import type { AuditFieldChange, AuditActionLog } from '@/regionAPI/st/st_stock_shared/types';
import { auditActionLogAPI } from '@/regionAPI/audit/audit_action_log/api';

const FIELD_LABELS: Record<string, string> = {
  // Parameters / CTM scoring
  code: 'รหัสข้อมูล',
  name: 'ชื่อ/คำอธิบาย',
  score: 'คะแนนเครดิต',
  is_active: 'สถานะการใช้งาน',
  min_age: 'อายุเริ่มต้น (ปี)',
  max_age: 'อายุสูงสุด (ปี)',
  min_income: 'รายได้เริ่มต้น (บาท)',
  max_income: 'รายได้สูงสุด (บาท)',
  remark: 'หมายเหตุ',
  // Stock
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
  audit_remark: 'เหตุผลการแก้ไข',
};

const AUDIT_STORAGE_KEY = 'SYSTEM_AUDIT_LOGS';

export const trackChanges = (
  original: Record<string, unknown>,
  updated: Record<string, unknown>,
  fieldsToTrack: string[],
): AuditFieldChange[] => {
  const changes: AuditFieldChange[] = [];

  fieldsToTrack.forEach((field) => {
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

export interface CreateAuditEntryOptions {
  logIdPrefix?: string;
  persistLocal?: boolean;
  dispatchParametersEvent?: boolean;
}

export const createAuditEntry = (
  params: Omit<AuditActionLog, 'log_id' | 'performed_at'>,
  options: CreateAuditEntryOptions = {},
): AuditActionLog => {
  const {
    logIdPrefix = 'LOG',
    persistLocal = true,
    dispatchParametersEvent = false,
  } = options;

  const newEntry: AuditActionLog = {
    ...params,
    log_id: `${logIdPrefix}-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    performed_at: new Date().toISOString(),
  };

  auditActionLogAPI
    .createActionLog({
      ...newEntry,
      vehicle_id: newEntry.vehicle_id || null,
      reason: newEntry.reason || null,
      changes: newEntry.changes || null,
      doc_no: newEntry.doc_no || null,
    })
    .catch((err) => console.error('Failed to save Audit Log to DB:', err));

  if (persistLocal) {
    try {
      const existingLogs = JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
      const updatedLogs = [newEntry, ...existingLogs].slice(0, 2000);
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updatedLogs));
    } catch (error) {
      console.error('Failed to save Audit Log to localStorage:', error);
    }
  }

  globalThis.dispatchEvent(new CustomEvent('system-audit-updated', { detail: newEntry }));
  if (dispatchParametersEvent) {
    globalThis.dispatchEvent(new CustomEvent('parameters-audit-updated', { detail: newEntry }));
  }

  return newEntry;
};

export const getAuditLogs = (): AuditActionLog[] => {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

export const clearAuditLogs = () => {
  localStorage.removeItem(AUDIT_STORAGE_KEY);
  globalThis.dispatchEvent(new CustomEvent('system-audit-updated'));
};

export const auditLogger = {
  logAction: async (
    action_type: 'CREATE' | 'UPDATE' | 'DELETE' | 'VIEW' | 'PRINT' | 'APPROVE' | 'REJECT',
    module_name: string,
    ref_no: string,
    reason?: string,
    changes?: AuditFieldChange[],
    performed_by?: string,
  ) => {
    createAuditEntry(
      {
        action_type: action_type as AuditActionLog['action_type'],
        module_name,
        ref_no,
        reason: reason || '',
        performed_by: performed_by || 'System User',
        changes: changes || [],
        doc_no: ref_no,
      },
      { logIdPrefix: 'PLOG', persistLocal: false, dispatchParametersEvent: true },
    );
  },
};
