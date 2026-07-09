export interface SlActivityRecord {
  updated_at?: string;
  updated_by?: string;
  id: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active: boolean;
}

export type SlActivity = SlActivityRecord;

export interface SlActivityUpsertPayload {
  company_os_id?: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active?: boolean;
}

export type SlActivityRequest = SlActivityUpsertPayload;

export interface SlActivityResponse {
  id: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active: boolean;
}

