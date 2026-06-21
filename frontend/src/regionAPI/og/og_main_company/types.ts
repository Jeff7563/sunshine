// RegionAPI: Type definitions
// File: og\og_main_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgMainCompanyRecord {
	id?: number;
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	License_Key?: string;
}

export interface OgMainCompanyUpsertPayload {
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	License_Key?: string;
}
