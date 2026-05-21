export type OrganizationType = "head-office" | "branch";
export type CommissionCalculationMethod = "installment-years" | "fix-years";

export interface FinanceCompanyBase {
  financeCode: string;
  financeName: string;
  address1: string;
  address2: string;
  phone: string;
  financeCommission: number;
  compulsoryInsuranceCommission: number;
  salesStaffCommission: number;
  compulsoryInsuranceSalesStaffCommission: number;
  debtorAccountCode: string;
  taxId: string;
  organizationType: OrganizationType;
  branch?: string;
  commissionCalculationMethod: CommissionCalculationMethod;
  fixYears?: number;
  isActive: boolean;
}

export interface FinanceCompany extends FinanceCompanyBase {
  id: number;
}

export type FinanceCompanyFormData = FinanceCompanyBase;
