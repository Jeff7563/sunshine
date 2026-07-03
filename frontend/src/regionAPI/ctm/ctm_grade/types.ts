// RegionAPI: Type definitions
// File: ctm\ctm_grade\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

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
export type CustomerGrade = CtmGradeRecord;
export type CustomerGradeFormData = CtmGradeUpsertPayload;
