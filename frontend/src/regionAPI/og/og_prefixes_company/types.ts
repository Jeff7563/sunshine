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
