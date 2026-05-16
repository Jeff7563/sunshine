export interface SoftwareLicenseCompany {
  id: number;
  licenseNumber: string;
  companyName: string;
  address1: string;
  address2: string;
  phone: string;
  taxId: string;
  is_active?: boolean;
}

export interface SoftwareLicenseCompanyFormData {
  licenseNumber: string;
  companyName: string;
  address1: string;
  address2: string;
  phone: string;
  taxId: string;
  is_active: boolean;
}