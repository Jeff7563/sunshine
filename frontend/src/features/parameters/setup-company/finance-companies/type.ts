export interface FinanceCompany {
  id: number;
  financeCode: string;
  financeName: string;
  address1: string;
  address2: string;
  phone: string;
  financeCommission: number;
  debtorAccountCode: string;
  taxId: string;
  organizationType: 'head-office' | 'branch';
  branch?: string;
  commissionCalculationMethod: 'installment-years' | 'fix-years';
  fixYears?: number;
}

export interface FinanceCompanyFormData {
  financeCode: string;
  financeName: string;
  address1: string;
  address2: string;
  phone: string;
  financeCommission: number;
  debtorAccountCode: string;
  taxId: string;
  organizationType: 'head-office' | 'branch';
  branch?: string;
  commissionCalculationMethod: 'installment-years' | 'fix-years';
  fixYears?: number;
}