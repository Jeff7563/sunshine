// RegionAPI: Type definitions
// File: pd\pd_product_setup_transmission\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdProductTransmissionRecord {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
}

export interface PdProductTransmissionViewModel {
  id: number;
  transmission_id: number;
  transmission_code: string;
  transmission_name: string;
  is_active: boolean;
}

export interface PdProductTransmissionUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}
