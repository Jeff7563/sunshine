// RegionAPI: API layer
// File: bk\bk_passbook\types.ts
// Purpose: Type definitions for bk_passbook.

export interface BkPassbookRecord {
  id: number;
  account_number: string;
  bank_code: string;
  bank_name: string;
  description: string;
  account_code: string;
  account_name: string;
  notes: string;
  is_active: boolean;
}

export interface BkPassbookUpsertPayload {
  account_number: string;
  bank_code: string;
  bank_name: string;
  description: string;
  account_code?: string;
  account_name?: string;
  notes?: string;
  is_active?: boolean;
}
