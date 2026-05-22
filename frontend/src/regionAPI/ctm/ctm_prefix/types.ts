// RegionAPI: Type definitions
// File: ctm\ctm_prefix\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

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
