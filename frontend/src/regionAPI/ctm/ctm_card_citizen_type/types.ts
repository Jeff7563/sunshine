// RegionAPI: Type definitions
// File: ctm\ctm_card_citizen_type\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmCardCitizenTypeRecord {
  id: number;
  citizen_type_code: string;
  citizen_type_name: string;
}

export interface CtmCardCitizenTypeUpsertPayload {
  citizen_type_code: string;
  citizen_type_name: string;
}
