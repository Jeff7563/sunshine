// RegionAPI: Type definitions
// File: bk\bk_bank_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface BkBankCompanyRecord {
  id?: number;
  bank_company_code: string;
  bank_company_name: string;
  description: string;
  is_active: boolean;
}

export interface BkBankCompanyUpsertPayload {
  bank_company_code: string;
  bank_company_name: string;
  description?: string;
  is_active?: boolean;
}
export type BankItem = BkBankCompanyRecord;
export type BankFormData = BkBankCompanyUpsertPayload;
