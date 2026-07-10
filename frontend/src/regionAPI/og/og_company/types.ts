export interface OgCompanyRecord {
  id?: number;
  company_os_id?: number;
  prefix_id?: number;
  company_os_name: string;
  address_line?: string;
  phone_number?: string;
  tax_id?: string;
  email?: string;
  is_active?: boolean;
}

export type OgCompany = OgCompanyRecord;

export interface OgCompanyUpsertUpsertPayload {
  company_name?: any; // auto-injected
  prefix_id?: number;
  company_os_name: string;
  address_line?: string;
  phone_number: string;
  tax_id?: string;
  email: string;
  is_active?: boolean;
}

export type OgCompanyUpsertRequest = OgCompanyUpsertUpsertPayload;

export interface OgCompanyResponse {
  company_os_id?: number;
  prefix_id?: number;
  company_os_name: string;
  address_line: string;
  phone_number: string;
  tax_id: string;
  email: string;
  is_active: boolean;
}


