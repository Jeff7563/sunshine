export interface CompanySetupResult {
  id?: number;
  license_key: string;
  company_name: string;
  address_line: string;
  phone_number: string;
  tax_id: string;
  email: string;
  is_active: boolean;
}

export interface CompanyProfileItem {
  id?: number;
  license_key: string;
  company_name: string;
  address_line: string;
  phone_number: string;
  tax_id: string;
  email: string;
  is_active: boolean;
}

export interface CompanySetupFormData {
  license_key: string;
  company_name: string;
  address_line: string;
  phone_number: string;
  tax_id: string;
  email: string;
  is_active: boolean;
}