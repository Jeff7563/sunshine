export interface CompanySetupResult {
  companyId: number;
  licenseKey: string;
  companyName: string;
  addressLine: string;
  phoneNumber: string;
  taxId: string;
  email: string;
}

export interface CompanyProfileItem {
  id: number;
  licenseKey: string;
  companyName: string;
  addressLine: string;
  phoneNumber: string;
  taxId: string;
  email: string;
}

export interface CompanySetupFormData {
  licenseKey: string;
  companyName: string;
  addressLine: string;
  phoneNumber: string;
  taxId: string;
  email: string;
}