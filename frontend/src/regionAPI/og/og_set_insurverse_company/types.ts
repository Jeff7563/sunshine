// RegionAPI: Type definitions
// File: og\og_set_insurverse_company\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgSetInsurverseCompanyRecord {
	id: number;
	insurance_type_id?: number;
	insurance_type_code?: string;
	insurance_type_name?: string;
	insurverse_company_code: string;
	prefix_id?: number;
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
	brand_id?: number;
	brand_name?: string;
	submodel_id?: number;
	submodel_name?: string;
	insurance_activation_date?: string;
	insurance_expiry_date?: string;
	insurance_duration_days?: number;
	insurverse_is_active: boolean;
}

export interface OgSetInsurverseCompanyUpsertPayload {
	insurance_type_id?: number;
	insurverse_company_code: string;
	prefix_id?: number;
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
	brand_id?: number;
	submodel_id?: number;
	insurance_activation_date?: string;
	insurance_expiry_date?: string;
	insurance_duration_days?: number;
	insurverse_is_active?: boolean;
}

/** ค่า state ฟอร์มหน้าตั้งค่าประกันภัย (commission เป็น string|number ขณะพิมพ์, สถานะใช้ insurance_is_active) */
export interface OgSetInsurverseCompanyFormData {
	insurance_type_id?: number;
	insurance_type_code: string;
	insurance_type_name: string;
	insurverse_company_code: string;
	prefix_id?: number;
	insurverse_company_name: string;
	insurverse_address_line1?: string;
	insurverse_address_line2?: string;
	insurverse_phone_number1?: string;
	insurverse_phone_number2?: string;
	insurverse_tax_id?: string;
	insurverse_organization_type: string;
	insurverse_branch_no?: string;
	insurverse_commission_insurance_pct?: string | number;
	insurverse_commission_compulsory_pct?: string | number;
	insurverse_commission_insurance_sales_pct?: string | number;
	insurverse_commission_compulsory_sales_pct?: string | number;
	insurverse_remark?: string;
	brand_id?: number;
	submodel_id?: number;
	insurance_duration_days?: number;
	insurance_activation_date?: string;
	insurance_expiry_date?: string;
	insurance_is_active?: boolean;
}
