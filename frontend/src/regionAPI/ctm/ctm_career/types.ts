// RegionAPI: Type definitions
// File: ctm\ctm_career\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmCareerRecord {
  id: number;
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
  company_os_id?: number | null;
  occupation_group_id?: number | null;
}

export interface CtmCareerUpsertPayload {
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
  company_os_id?: number | null;
  occupation_group_id?: number | null;
}
