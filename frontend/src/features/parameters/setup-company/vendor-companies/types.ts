export type VendorType = 'COMPANY' | 'PERSON';
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'CHEQUE' | 'CREDIT';
export type OrgType = 'HQ' | 'BRANCH';

export interface VendorCompany {
  id: number;
  vendor_id: number;
  vendor_name: string;
  address: string;
  phone_no: string;
  email: string;
  credit_term_days: number;
  vendor_type: VendorType;
  account_code: string;
  customer_ref_id: string;
  vendor_ref_id: string;
  tax_id: string;
  org_type: OrgType;
  branch_no: string;
  default_payment_method: PaymentMethod;
  remark: string;
  is_active: boolean;
}

export interface VendorCompanyFormData {
  vendor_id: number;
  vendor_name: string;
  address: string;
  phone_no: string;
  email: string;
  credit_term_days: number;
  vendor_type: VendorType;
  account_code: string;
  customer_ref_id: string;
  vendor_ref_id: string;
  tax_id: string;
  org_type: OrgType;
  branch_no: string;
  default_payment_method: PaymentMethod;
  remark: string;
  is_active: boolean;
}