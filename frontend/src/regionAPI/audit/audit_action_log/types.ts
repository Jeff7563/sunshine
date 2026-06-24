export interface AuditFieldChange {
  field_name: string;
  field_label: string;
  old_value: string | null;
  new_value: string | null;
}

export interface AuditActionLog {
  id: number;
  company_os_id: number | null;
  log_id: string;
  action_type: string;
  module_name: string;
  ref_no: string;
  vehicle_id: string | null;
  performed_by: string;
  performed_at: string;
  reason: string | null;
  changes: AuditFieldChange[] | null;
  doc_no: string | null;
  created_at: string;
}

export interface CreateActionLogRequest {
  log_id: string;
  action_type: string;
  module_name: string;
  ref_no: string;
  vehicle_id?: string | null;
  performed_by: string;
  performed_at: string;
  reason?: string | null;
  changes?: AuditFieldChange[] | null;
  doc_no?: string | null;
}
