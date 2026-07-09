export interface OgPrefixesCompanyRecord {
  og_prefixes_company_id: number;
  code_prefix: string;
  prefix_name: string;
  is_active: boolean;
}

export type OgPrefixesCompany = OgPrefixesCompanyRecord;

export interface OgPrefixesCompanyUpsertUpsertPayload {
  code_prefix: string;
  prefix_name: string;
  is_active?: boolean;
}

export type OgPrefixesCompanyUpsertRequest = OgPrefixesCompanyUpsertUpsertPayload;

export interface OgPrefixesCompanyResponse {
  og_prefixes_company_id: number;
  code_prefix: string;
  prefix_name: string;
  is_active: boolean;
}


