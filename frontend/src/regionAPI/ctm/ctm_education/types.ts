// RegionAPI: Type definitions
// File: ctm\ctm_education\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmEducationRecord {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
  company_os_id?: number | null;
}

export interface CtmEducationUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
  company_os_id?: number | null;
}
