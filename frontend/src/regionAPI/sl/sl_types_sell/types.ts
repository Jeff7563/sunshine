export interface SlTypesSellRecord {
  id: number;
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
}

export type SlTypesSell = SlTypesSellRecord;

export interface SlTypesSellUpsertPayload {
  id?: number;
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
}

export type SlTypesSellRequest = SlTypesSellUpsertPayload;

export interface SlTypesSellResponse {
  id: number;
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
}

