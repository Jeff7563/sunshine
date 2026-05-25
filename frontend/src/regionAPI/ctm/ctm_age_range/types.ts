// RegionAPI: Type definitions
// File: ctm\ctm_age_range\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmAgeRangeRecord {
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
}

export interface CtmAgeRangeUpsertPayload {
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
}
