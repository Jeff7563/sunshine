export interface SlActivityRecord {
  id: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active: boolean;
  company_os_id?: number | null;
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
