export interface OgMainCompanyRecord {
  id?: number;
  og_main_company_id?: any; // auto-injected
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

export interface OgMainCompanyUpsertUpsertPayload {
  License_Key?: any; // auto-injected
  company_name?: any; // auto-injected
  company_os_name?: string;
  address_line?: string;
  phone_number?: string;
  tax_id?: string;
  email?: string;
  license_key?: string;
}

export type OgMainCompanyUpsertRequest = OgMainCompanyUpsertUpsertPayload;

export interface OgMainCompanyResponse {
  company_os_id?: number;
  company_os_name: string;
  address_line?: string;
  phone_number?: string;
  tax_id?: string;
  email?: string;
  license_key?: string;
}


