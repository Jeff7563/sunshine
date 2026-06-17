export interface SlActivityRecord {
  id: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active: boolean;
}

export interface SlActivityUpsertPayload {
  id?: number;
  code: string;
  name: string;
  score: number;
  remark?: string;
  is_active?: boolean;
}
