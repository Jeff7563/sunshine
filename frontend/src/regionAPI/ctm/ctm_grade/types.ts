export interface CtmGradeRecord {
  id: number;
  code: string;
  name: string;
  allow_credit: boolean;
  remark?: string;
  is_active: boolean;
}

export interface CtmGradeUpsertPayload {
  code: string;
  name: string;
  allow_credit: boolean;
  remark?: string;
  is_active?: boolean;
}
