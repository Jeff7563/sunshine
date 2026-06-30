// RegionAPI: Type definitions
// File: vat\vat_types\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface VatTypeRecord {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export interface VatTypeUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}
