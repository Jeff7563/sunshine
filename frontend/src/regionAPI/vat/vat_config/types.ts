// RegionAPI: Type definitions
// File: vat\vat_config\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface VatConfigRecord {
  id: number;
  rate: number;
  is_active: boolean;
}

export interface VatConfigUpsertPayload {
  rate: number;
  is_active?: boolean;
}