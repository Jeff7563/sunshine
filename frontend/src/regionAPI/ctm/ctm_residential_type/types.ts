// RegionAPI: Type definitions
// File: ctm\ctm_residential_type\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmResidentialTypeRecord {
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
}

export interface CtmResidentialTypeUpsertPayload {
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
}
