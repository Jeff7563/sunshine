// RegionAPI: Type definitions
// File: ctm\ctm_address_type\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmAddressTypeRecord {
  id: number;
  code: string;
  name: string;
}

export interface CtmAddressTypeUpsertPayload {
  code: string;
  name: string;
}
