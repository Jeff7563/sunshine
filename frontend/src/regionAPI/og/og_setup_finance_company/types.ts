// RegionAPI: Type definitions
// File: og\og_setup_finance_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgSetupFinanceCompanyRecord {
  id?: number;
  company_code: string;
  prefix_name?: string;
  company_name: string;
  address_line1: string;
  address_line2: string;
  phone: string;
  email: string;
  commition_rate: string;
  debtor_account_code: string;
  tax_id: string;
  type_company: string;
  branch_no?: string;
  fix_term_years_actual?: number;
  fix_term_years?: number;
}

export interface OgSetupFinanceCompanyUpsertPayload {
  id?: number;
  company_code: string;
  prefix_name?: string;
  company_name: string;
  address_line1: string;
  address_line2?: string;
  phone: string;
  email: string;
  commition_rate?: string;
  debtor_account_code?: string;
  tax_id?: string;
  type_company: string;
  branch_no?: string;
  fix_term_years_actual?: number;
  fix_term_years?: number;
}
