// RegionAPI: Type definitions
// File: ctm\ctm_card_citizen_type\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmCardCitizenTypeRecord {
  id: number;
  code: string;
  name: string;
}

export interface CtmCardCitizenTypeUpsertPayload {
  code: string;
  name: string;
}
