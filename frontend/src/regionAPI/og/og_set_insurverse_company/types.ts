export interface OgSetInsurverseCompanyRecord {
  id?: number;
  ins_insurance_types_id?: any; // auto-injected
  insurance_type_code?: any; // auto-injected
  pd_product_brand_id?: any; // auto-injected
  pd_product_sub_model_id?: any; // auto-injected
  og_set_insurverse_company_id?: any; // auto-injected
  insurance_type_id?: number;
  brand_name?: string;
  submodel_name?: string;
  activation_date?: string;
  expiry_date?: string;
  insurance_duration_days?: number;
  brand_id?: number;
  submodel_id?: number;
  insurance_type_name?: string;
  og_insurverse_company_id: number;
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
  insurverse_is_active: boolean;
}

export type OgSetInsurverseCompany = OgSetInsurverseCompanyRecord;

export interface OgSetInsurverseCompanyUpsertPayload {
  submodel_id?: number;
  activation_date?: string;
  expiry_date?: string;
  insurance_is_active?: boolean;
  pd_product_brand_id?: number;
  pd_product_sub_model_id?: number;
  ins_insurance_types_id?: number;
  insurance_type_code?: string;
  insurance_type_name?: string;
  brand_id?: number;
  insurance_type_id?: number;
  insurance_activation_date?: string;
  insurance_expiry_date?: string;
  insurance_duration_days?: number;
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
  insurverse_is_active?: boolean;
}

export type OgSetInsurverseCompanyUpsertRequest = OgSetInsurverseCompanyUpsertPayload;

export interface OgSetInsurverseCompanyResponse {
  og_insurverse_company_id: number;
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
  insurverse_is_active: boolean;
}


