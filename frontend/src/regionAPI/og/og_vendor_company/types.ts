export interface OgVendorCompanyRecord {
  id?: any; // auto-injected
  prefix_id?: number;
  bank_id?: number;
  vendor_id: number;
  vendor_code?: string;
  og_prefixes_company_id?: number;
  vendor_name: string;
  address: string;
  phone_no: string;
  email: string;
  credit_term_days: number;
  vendor_type: string;
  account_code: string;
  customer_ref_id?: number;
  tax_id: string;
  org_type: string;
  branch_no: string;
  default_payment_method: string;
  remark: string;
  is_active: boolean;
  bk_bank_company_id?: number;
  bank_account_no: string;
  bank_account_name: string;
  bank_branch: string;
  og_vendor_company_types_id?: number;
  typesell: string[];
}

export type OgVendorCompany = OgVendorCompanyRecord;

export interface OgVendorCompanyUpsertUpsertPayload {
  vendor_company_types_id?: any; // auto-injected
  prefix_id?: number;
  bank_id?: number;
  og_prefixes_company_id?: number;
  vendor_name: string;
  address?: string;
  phone_no?: string;
  email?: string;
  credit_term_days?: number;
  vendor_type: string;
  account_code?: string;
  customer_ref_id?: number;
  tax_id?: string;
  org_type?: string;
  branch_no?: string;
  default_payment_method?: string;
  remark?: string;
  is_active?: boolean;
  bk_bank_company_id?: number;
  bank_account_no?: string;
  bank_account_name?: string;
  bank_branch?: string;
  og_vendor_company_types_id?: number;
  typesell?: string[];
}

export type OgVendorCompanyUpsertRequest = OgVendorCompanyUpsertUpsertPayload;

export interface OgVendorCompanyResponse {
  vendor_id: number;
  vendor_code?: string;
  og_prefixes_company_id?: number;
  vendor_name: string;
  address: string;
  phone_no: string;
  email: string;
  credit_term_days: number;
  vendor_type: string;
  account_code: string;
  customer_ref_id?: number;
  tax_id: string;
  org_type: string;
  branch_no: string;
  default_payment_method: string;
  remark: string;
  is_active: boolean;
  bk_bank_company_id?: number;
  bank_account_no: string;
  bank_account_name: string;
  bank_branch: string;
  og_vendor_company_types_id?: number;
  typesell: string[];
}


