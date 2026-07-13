export interface OgMainCompanyRecord {
  id?: number;
  og_main_company_id?: number | null;
  company_os_id?: number;
  company_os_name?: string;
  company_name?: string;
  address_line?: string;
  phone_number?: string;
  tax_id?: string;
  email?: string;
  license_key?: string;
  License_Key?: string;
}

export type OgMainCompany = OgMainCompanyRecord;

export interface OgMainCompanyUpsertPayload {
  License_Key?: string | null;
  company_name?: string | null;
  company_os_name?: string;
  address_line?: string;
  phone_number?: string;
  tax_id?: string;
  email?: string;
  license_key?: string;
}

export type OgMainCompanyUpsertRequest = OgMainCompanyUpsertPayload;

export interface OgMainCompanyResponse {
  company_os_id?: number;
  company_os_name: string;
  address_line?: string;
  phone_number?: string;
  tax_id?: string;
  email?: string;
  license_key?: string;
}


