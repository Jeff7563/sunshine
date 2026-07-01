// RegionAPI: Type definitions
// File: og\og_prefixes_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgPrefixesCompanyRecord {
  id?: number;
  code_prefix: string;
  prefix_name: string;
  is_active: boolean;
}

export interface OgPrefixesCompanyUpsertPayload {
  code_prefix: string;
  prefix_name: string;
  is_active?: boolean;
}

/** UI view-model for Company Prefix setup page */
export interface CompanyPrefixItem {
  id: number;
  prefix_id: number;
  prefix_code: string;
  prefix_name: string;
  prefix_remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface CompanyPrefixFormData {
  prefix_code: string;
  prefix_name: string;
  prefix_remark: string;
  is_active: boolean;
}
