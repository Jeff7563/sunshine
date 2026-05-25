// RegionAPI: Type definitions
// File: pr\pr_freebie\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PrFreebieRecord {
  freebie_id: number;
  freebie_code: string;
  freebie_name: string;
  description: string;
  amount: number;
  is_active: boolean;
}

export interface PrFreebieUpsertPayload {
  freebie_code: string;
  freebie_name: string;
  description?: string;
  amount?: number;
  is_active?: boolean;
}
