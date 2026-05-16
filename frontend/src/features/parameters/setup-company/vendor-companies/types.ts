export type VendorType = 'goods' | 'service' | 'goods-service';
export type PaymentMethod = 'cash' | 'transfer' | 'cheque' | 'credit';
export type OrgType = 'head-office' | 'branch';

export interface VendorCompany {
  vendor_id: number;
  vendor_name: string;
  address: string;
  phone_no: string;
  email: string;
  credit_term_days: number;
  vendor_type: VendorType;
  account_code: string;
  customer_ref_id: string;
  tax_id: string;
  org_type: OrgType;
  branch_no: string;
  default_payment_method: PaymentMethod;
  remark: string;
  is_active: boolean;
}

export interface VendorCompanyFormData {
  vendor_name: string;
  address: string;
  phone_no: string;
  email: string;
  credit_term_days: number;
  vendor_type: VendorType;
  account_code: string;
  customer_ref_id: string;
  tax_id: string;
  org_type: OrgType;
  branch_no: string;
  default_payment_method: PaymentMethod;
  remark: string;
  is_active: boolean;
}
