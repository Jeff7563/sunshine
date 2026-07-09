export interface BkBankCompanyRecord {
  id?: number;
  bk_bank_company_id?: number;
  bank_company_code: string;
  bank_company_name: string;
  description: string;
  is_active: boolean;
}

export type BkBankCompany = BkBankCompanyRecord;

export interface BkBankCompanyUpsertUpsertPayload {
  bank_company_code: string;
  bank_company_name: string;
  description?: string;
  is_active?: boolean;
}

export type BkBankCompanyUpsertRequest = BkBankCompanyUpsertUpsertPayload;

export interface BkBankCompanyListQuery {
  include_inactive?: boolean;
}

export interface BkBankCompanyResponse {
  bk_bank_company_id?: number;
  bank_company_code: string;
  bank_company_name: string;
  description: string;
  is_active: boolean;
}



export type BankItem = BkBankCompanyRecord;
export type BankFormData = BkBankCompanyUpsertUpsertPayload;
