export interface SlActivityRecord {
  id: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active: boolean;
  company_os_id?: number | null;
  updated_at?: string;
  updated_by?: string;
}

export interface SlActivityUpsertPayload {
  id?: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active?: boolean;
  company_os_id?: number | null;
}
export type ActivityFormData = SlActivityUpsertPayload;
export type ActivityItem = SlActivityRecord;
export type ActivityResult = SlActivityRecord;
