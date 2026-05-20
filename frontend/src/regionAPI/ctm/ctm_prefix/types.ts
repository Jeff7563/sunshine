export interface CtmPrefixRecord {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active: boolean;
}

export interface CtmPrefixUpsertPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
