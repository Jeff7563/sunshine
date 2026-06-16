// RegionAPI: Type definitions
// File: og\og_setup_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgSetupCompanyRecord {
	id?: number;
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	is_active: boolean;
}

export interface OgSetupCompanyUpsertPayload {
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	is_active: boolean;
}
