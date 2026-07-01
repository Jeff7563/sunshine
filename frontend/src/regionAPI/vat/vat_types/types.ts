// RegionAPI: Type definitions
// File: vat\vat_types\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface VatTypesRecord {
  id: number;
  name: string;
  code: string | null;
  is_active: boolean;
}

export interface VatTypesUpsertPayload {
  name: string;
  code?: string;
  is_active?: boolean;
}
