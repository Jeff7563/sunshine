// RegionAPI: Type definitions
// File: og\og_company\types.ts
// Purpose: Define request/response contracts and frontend data models for og_company (Setup Company Profile).

export interface OgCompanyRecord {
	id?: number;
	prefix_id?: number;
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	is_active: boolean;
}

export interface OgCompanyUpsertPayload {
	prefix_id?: number;
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	is_active: boolean;
}
