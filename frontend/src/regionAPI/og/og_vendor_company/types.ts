// RegionAPI: Type definitions
// File: og\og_vendor_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgVendorCompanyRecord {
	id: number;
	vendor_id: number;
	prefix_name?: string;
	vendor_name: string;
	address: string;
	phone_no: string;
	email: string;
	credit_term_days: number;
	vendor_type: 'company' | 'individual';
	account_code: string;
	customer_ref_id: string;
	tax_id: string;
	org_type: 'head-office' | 'branch';
	branch_no: string;
	default_payment_method: string;
	remark: string;
	is_active: boolean;
	bank_id?: number | null;
	bank_account_no?: string;
	bank_account_name?: string;
	bank_branch?: string;
	vendor_company_types_id?: number | null;
	typesell?: string[];
}

export interface OgVendorCompanyUpsertPayload {
	prefix_name?: string;
	vendor_name: string;
	address: string;
	phone_no: string;
	email: string;
	credit_term_days: number | '';
	vendor_type: 'company' | 'individual';
	account_code: string;
	customer_ref_id: string;
	tax_id: string;
	org_type: 'head-office' | 'branch';
	branch_no: string;
	default_payment_method: string;
	remark: string;
	is_active: boolean;
	bank_id?: number | null;
	bank_account_no?: string;
	bank_account_name?: string;
	bank_branch?: string;
	vendor_company_types_id?: number | null;
	typesell?: string[];
}
