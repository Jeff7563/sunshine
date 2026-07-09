export interface OgSetupFinanceCompanyRecord {
  id?: number;
  branch_no?: string;
  og_financial_company_id?: number;
  company_code: string;
  prefix_id?: number;
  company_name?: string;
  address_line1: string;
  address_line2?: string;
  phone: string;
  email: string;
  commition_rate?: string;
  debtor_account_code?: string;
  tax_id?: string;
  type_company?: string;
  fix_term_years_actual?: number;
  fix_term_years?: number;
}

export type OgSetupFinanceCompany = OgSetupFinanceCompanyRecord;

export interface OgSetupFinanceCompanyUpsertUpsertPayload {
  branch_no?: string;
  id?: any; // auto-injected
  company_os_name?: any; // auto-injected
  company_code: string;
  prefix_id?: number;
  company_name?: string;
  address_line1: string;
  address_line2?: string;
  phone: string;
  email: string;
  commition_rate?: string;
  debtor_account_code?: string;
  tax_id?: string;
  type_company?: string;
  fix_term_years_actual?: number;
  fix_term_years?: number;
}

export type OgSetupFinanceCompanyUpsertRequest = OgSetupFinanceCompanyUpsertUpsertPayload;

export interface OgSetupFinanceCompanyResponse {
  og_financial_company_id?: number;
  company_code: string;
  prefix_id?: number;
  company_name?: string;
  address_line1: string;
  address_line2?: string;
  phone: string;
  email: string;
  commition_rate?: string;
  debtor_account_code?: string;
  tax_id?: string;
  type_company?: string;
  fix_term_years_actual?: number;
  fix_term_years?: number;
}


