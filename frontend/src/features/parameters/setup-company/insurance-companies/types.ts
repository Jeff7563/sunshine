export type OrganizationType = 'head-office' | 'branch';

export interface InsuranceCompany {
  id: number;
  companyCode: string;
  companyName: string;
  address1: string;
  address2: string;
  phone: string;
  taxId: string;
  organizationType: OrganizationType;
  branch?: string;
  insuranceCommission: number;
  compulsoryInsuranceCommission: number;
  salesStaffCommission: number;
  compulsoryInsuranceSalesStaffCommission: number;
}

export interface InsuranceCompanyFormData {
  companyCode: string;
  companyName: string;
  address1: string;
  address2: string;
  phone: string;
  taxId: string;
  organizationType: OrganizationType;
  branch?: string;
  insuranceCommission: number;
  compulsoryInsuranceCommission: number;
  salesStaffCommission: number;
  compulsoryInsuranceSalesStaffCommission: number;
}