// RegionAPI: Type definitions
// File: ctm\ctm_party_type\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmPartyTypeRecord {
  id: number;
  code: string;
  name: string;
}

export interface CtmPartyTypeUpsertPayload {
  code: string;
  name: string;
}
