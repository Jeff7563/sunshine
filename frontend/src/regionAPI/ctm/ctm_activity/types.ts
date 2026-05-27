// RegionAPI: Type definitions
// File: ctm\ctm_activity\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmActivityRecord {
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

export interface CtmActivityUpsertPayload {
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
