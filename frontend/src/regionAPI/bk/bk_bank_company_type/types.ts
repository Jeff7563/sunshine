// RegionAPI: Type definitions
// File: bk\bk_bank_company_type\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface BkBankCompanyTypeRecord {
  id?: number;
  bank_company_type_code: string;
  bank_company_type_name: string;
  description: string;
  is_active: boolean;
}

export interface BkBankCompanyTypeUpsertPayload {
  bank_company_type_code: string;
  bank_company_type_name: string;
  description?: string;
  is_active?: boolean;
}