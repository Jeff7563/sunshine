export interface CtmGroupRecord {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active: boolean;
}

export interface CtmGroupUpsertPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
