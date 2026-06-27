// RegionAPI: Type definitions
// File: og\og_set_insurverse_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgSetInsurverseCompanyRecord {
	id: number;
	insurverse_company_code: string;
	insurverse_prefix_name?: string;
	insurverse_company_name: string;
	insurverse_address_line1: string;
	insurverse_address_line2: string;
	insurverse_phone_number1: string;
	insurverse_phone_number2: string;
	insurverse_tax_id: string;
	insurverse_organization_type: string;
	insurverse_branch_no: string;
	insurverse_commission_insurance_pct: number;
	insurverse_commission_compulsory_pct: number;
	insurverse_commission_insurance_sales_pct: number;
	insurverse_commission_compulsory_sales_pct: number;
	insurverse_remark: string;
	insurverse_is_active: boolean;
}

export interface OgSetInsurverseCompanyUpsertPayload {
	insurverse_company_code: string;
	insurverse_prefix_name?: string;
	insurverse_company_name: string;
	insurverse_address_line1?: string;
	insurverse_address_line2?: string;
	insurverse_phone_number1?: string;
	insurverse_phone_number2?: string;
	insurverse_tax_id?: string;
	insurverse_organization_type: string;
	insurverse_branch_no?: string;
	insurverse_commission_insurance_pct?: number;
	insurverse_commission_compulsory_pct?: number;
	insurverse_commission_insurance_sales_pct?: number;
	insurverse_commission_compulsory_sales_pct?: number;
	insurverse_remark?: string;
	insurverse_is_active?: boolean;
}
