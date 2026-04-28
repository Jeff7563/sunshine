export type CreditApprovalStatus = 'W' | 'P' | 'C' | 'R' | 'U' | 'L';
export type InterestRatePeriod = 'month' | 'year';
export type RoundType = 'none' | '1' | '5' | '10';
export type CarStatus = 'new' | 'old';

export interface SalesInstallmentGuarantor {
	id: number;
	code: string;
	name: string;
	relation: string;
}

export interface SalesInstallmentCollateral {
	id: number;
	code: string;
	detail: string;
	note: string;
}

export interface SalesInstallmentCreditRequestFormData {
	branch_id: number;
	branchCode: string;
	branchName: string;
	requestDate: string;
	creditRequestNo: string;
	previousCreditRequestNo: string;
	approvalStatus: CreditApprovalStatus;
	customerId: string;
	customerCode: string;
	customerName: string;
	firstName: string;
	lastName: string;
	salespersonId: string;
	salespersonName: string;
	productType: string;
	brand: string;
	model: string;
	variant: string;
	color: string;
	size: string;
	vehicleUser: string;
	carStatus: CarStatus;
	cashPriceWithVat: number;
	downPaymentWithVat: number;
	cashPriceBeforeVat: number;
	downPaymentBeforeVat: number;
	principalBeforeVat: number;
	principalWithVat: number;
	installmentMonths: number;
	installmentTerms: number;
	interestRate: number;
	interestRatePeriod: InterestRatePeriod;
	hirePurchaseInterestRate: number;
	totalInterest: number;
	installmentPriceBeforeVat: number;
	installmentPerTermBeforeVat: number;
	installmentPriceWithVat: number;
	installmentPerTermWithVat: number;
	vatRate: number;
	lateFeeRate: number;
	gracePeriodDays: number;
	roundType: RoundType;
	principalSummary: number;
	vatSummary: number;
	interestSummary: number;
	contractTotal: number;
    creditApproverId: string;
    creditApproverName: string;
    rejectionReason: string;
    guarantors: SalesInstallmentGuarantor[];
    collaterals: SalesInstallmentCollateral[];
    remarks: string;
    creditApprovalNo: string;
    maxCreditScore: string;
    creditScore: string;
    approvalCreditScore: string;
    

}

export const createEmptySalesInstallmentCreditRequestForm = (): SalesInstallmentCreditRequestFormData => ({
	branch_id: 0,
	branchCode: '',
	branchName: '',
	requestDate: new Date().toISOString().split('T')[0] ?? '',
	creditRequestNo: '',
	previousCreditRequestNo: '',
    
	approvalStatus: 'W',
	customerId: '',
	customerCode: '',
	customerName: '',
	firstName: '',
	lastName: '',
	salespersonId: '',
	salespersonName: '',
	productType: '',
	brand: '',
	model: '',
	variant: '',
	color: '',
	size: '',
	vehicleUser: '',
	carStatus: 'new',
	cashPriceWithVat: 0,
	downPaymentWithVat: 0,
	cashPriceBeforeVat: 0,
	downPaymentBeforeVat: 0,
	principalBeforeVat: 0,
	principalWithVat: 0,
	installmentMonths: 0,
	installmentTerms: 0,
	interestRate: 0,
	interestRatePeriod: 'month',
	hirePurchaseInterestRate: 0,
	totalInterest: 0,
	installmentPriceBeforeVat: 0,
	installmentPerTermBeforeVat: 0,
	installmentPriceWithVat: 0,
	installmentPerTermWithVat: 0,
	vatRate: 7,
	lateFeeRate: 0,
	gracePeriodDays: 0,
	roundType: 'none',
	principalSummary: 0,
	vatSummary: 0,
	interestSummary: 0,
	contractTotal: 0,
    creditApproverId: '',
    creditApproverName: '',
    rejectionReason: '',
    guarantors: [],
    collaterals: [],
    remarks: '',
    creditApprovalNo: '',
    maxCreditScore: '',
    creditScore: '',
    approvalCreditScore: '',
});

