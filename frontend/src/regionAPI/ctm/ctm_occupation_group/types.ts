// RegionAPI: Type definitions
// File: ctm\ctm_occupation_group\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmOccupationGroupRecord {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
  company_os_id?: number | null;
}

export interface CtmOccupationGroupUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
  company_os_id?: number | null;
}
