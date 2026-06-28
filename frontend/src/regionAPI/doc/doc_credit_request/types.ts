export interface DocCreditRequestGuarantor {
  guarantorId: number;
  creditRequestId: number;
  code: string | null;
  name: string | null;
  relation: string | null;
}

export interface DocCreditRequestCollateral {
  collateralId: number;
  creditRequestId: number;
  code: string | null;
  detail: string | null;
  note: string | null;
}

export interface DocCreditRequestRecord {
  creditRequestId: number;
  creditRequestNo: string;
  requestDate: string;
  previousCreditRequestNo: string | null;
  applicationType: string;
  approvalStatus: string;
  branchCode: string | null;
  branchName: string | null;
  salespersonId: string | null;
  salespersonName: string | null;
  customerId: number | null;
  customerCode: string | null;
  customerName: string | null;
  firstName: string | null;
  lastName: string | null;
  financeCompany: string | null;
  creditApprovalNo: string | null;
  creditApproverId: string | null;
  creditApproverName: string | null;
  rejectionReason: string | null;
  maxCreditScore: string | null;
  creditScore: string | null;
  approvalCreditScore: string | null;
  productType: string | null;
  brand: string | null;
  model: string | null;
  variant: string | null;
  color: string | null;
  size: string | null;
  vehicleUser: string | null;
  carStatus: string | null;
  cashPriceBeforeVat: string;
  cashPriceWithVat: string;
  downPaymentBeforeVat: string;
  downPaymentWithVat: string;
  principalBeforeVat: string;
  principalWithVat: string;
  installmentMonths: number;
  installmentTerms: number;
  interestRate: string;
  interestRatePeriod: string;
  hirePurchaseInterestRate: string;
  totalInterest: string;
  installmentPriceBeforeVat: string;
  installmentPerTermBeforeVat: string;
  installmentPriceWithVat: string;
  installmentPerTermWithVat: string;
  vatRate: string;
  lateFeeRate: string;
  gracePeriodDays: number;
  roundType: string;
  principalSummary: string;
  vatSummary: string;
  interestSummary: string;
  contractTotal: string;
  remarks: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  guarantors: DocCreditRequestGuarantor[];
  collaterals: DocCreditRequestCollateral[];
}

export interface DocCreditRequestCreatePayload {
  creditRequestNo: string;
  requestDate: string;
  previousCreditRequestNo?: string | null;
  applicationType: string;
  branchCode?: string | null;
  branchName?: string | null;
  salespersonId?: string | null;
  salespersonName?: string | null;
  customerId?: number | null;
  customerCode?: string | null;
  customerName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  financeCompany?: string | null;
  creditApprovalNo?: string | null;
  creditApproverId?: string | null;
  creditApproverName?: string | null;
  rejectionReason?: string | null;
  maxCreditScore?: string | null;
  creditScore?: string | null;
  approvalCreditScore?: string | null;
  productType?: string | null;
  brand?: string | null;
  model?: string | null;
  variant?: string | null;
  color?: string | null;
  size?: string | null;
  vehicleUser?: string | null;
  carStatus?: string | null;
  cashPriceBeforeVat: string;
  cashPriceWithVat: string;
  downPaymentBeforeVat: string;
  downPaymentWithVat: string;
  principalBeforeVat: string;
  principalWithVat: string;
  installmentMonths: number;
  installmentTerms: number;
  interestRate: string;
  interestRatePeriod: string;
  hirePurchaseInterestRate: string;
  totalInterest: string;
  installmentPriceBeforeVat: string;
  installmentPerTermBeforeVat: string;
  installmentPriceWithVat: string;
  installmentPerTermWithVat: string;
  vatRate: string;
  lateFeeRate: string;
  gracePeriodDays: number;
  roundType: string;
  principalSummary: string;
  vatSummary: string;
  interestSummary: string;
  contractTotal: string;
  remarks?: string | null;
  guarantors: { code?: string | null; name?: string | null; relation?: string | null }[];
  collaterals: { code?: string | null; detail?: string | null; note?: string | null }[];
}

export interface DocCreditRequestUpdateStatusPayload {
  status: string;
}
