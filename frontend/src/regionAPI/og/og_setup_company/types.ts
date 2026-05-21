export interface OgSetupCompanyRecord {
	id?: number;
	license_key: string;
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	is_active: boolean;
}

export interface OgSetupCompanyUpsertPayload {
	license_key: string;
	company_name: string;
	address_line: string;
	phone_number: string;
	tax_id: string;
	email: string;
	is_active: boolean;
}
