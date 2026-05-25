// RegionAPI: Type definitions
// File: og\og_vendor_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgVendorCompanyRecord {
	id: number;
	vendor_id: number;
	vendor_name: string;
	address: string;
	phone_no: string;
	email: string;
	credit_term_days: number;
	vendor_type: 'goods' | 'service' | 'goods_service'; /// จริงๆ ต้องเป็น นิติบุคล หรือ บุคคลธรรมดา
	account_code: string;
	customer_ref_id: string;
	tax_id: string;
	org_type: 'head-office' | 'branch';
	branch_no: string;
	default_payment_method: 'cash' | 'transfer' | 'cheque' | 'credit';
	remark: string;
	is_active: boolean;
}

export interface OgVendorCompanyUpsertPayload {
	vendor_name: string;
	address: string;
	phone_no: string;
	email: string;
	credit_term_days: number | '';
	vendor_type: 'goods' | 'service' | 'goods_service';  /// จริงๆ ต้องเป็น นิติบุคล หรือ บุคคลธรรมดา
	account_code: string;
	customer_ref_id: string;
	tax_id: string;
	org_type: 'head-office' | 'branch';
	branch_no: string;
	default_payment_method: 'cash' | 'transfer' | 'cheque' | 'credit';
	remark: string;
	is_active: boolean;
}
