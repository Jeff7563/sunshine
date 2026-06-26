// RegionAPI: Type definitions
// File: ctm\ctm_group\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmGroupRecord {
  id: number;
  code: string;
  name: string;
  discount?: number;
  remark?: string;
  is_active: boolean;
}

export interface CtmGroupUpsertPayload {
  code: string;
  name: string;
  discount?: number;
  remark?: string;
  is_active?: boolean;
}
