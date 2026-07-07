export type CreditApprovalStatus = 'W' | 'P' | 'C' | 'R' | 'U' | 'L';
export type CreditRequestApplicationType = 'cash_sale' | 'finance_sale' | 'credit_sale';
export type InterestRatePeriod = 'month' | 'year';
export type RoundType = 'none' | '1' | '5' | '10';
export type CarStatus = 'new' | 'old';

// ─── Sales Installment Contract Types ───────────────────────────────────────

export interface SalesAccessoryItem {
  id: number;
  code: string;
  name: string;
  is_gift: 'Y' | 'N' | 'A';
  gift_type?: string;
  quantity: number;
  unit_price: number;
  discount?: number;
  source?: 'internal' | 'external';
  type?: 'internal' | 'external';
  stock_remain?: number;
  status?: 'normal' | 'pending';
}

export interface SalesInstallmentContractFormData {
  contract_no: string;
  contract_date: string;
  branch_id: number;
  booking_no: string;
  quotation_no: string;
  credit_approval_no: string;
  customer_id: string;
  prefix: string;
  first_name: string;
  last_name: string;
  id_card_no: string;
  phone: string;
  address: string;
  salesperson_code: string;
  finance_staff_code: string;
  finance_company: string;
  lease_term_months: number;
  installment_interval_months: number;
  monthly_installment: number;
  down_payment: number;
  interest_rate: number;
  tax_rate: number;
  product_type: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
  size: string;
  chassis_no: string;
  engine_no: string;
  vehicle_status: string;
  vehicle_price: number;
  vehicle_discount: number;
  installment_price_with_accessories: number;
  storefront_price_with_vat: number;
  net_cash_price: number;
  delivery_date: string;
  actual_delivery_date: string;
  accessories: SalesAccessoryItem[];
  remark: string;
  vatType: 'inclusive' | 'exclusive';
  printAddress: string;
  printAddressLabel?: string;
  paidOnBehalf?: number;
  license_plate: string;
  payment_method: string;
  warehouse_code: string;
  chassisNo: string;
  down_payment_receipt :string;
  down_payment_receipt_date: string;
  first_monthly_payment : number;
last_monthly_payment : number;
next_monthly_payment :number;
interest_amount :number;
first_payment_date :string;
last_payment_date :string;
delivery_order_no :string;
delivery_order_date :string;
salesperson_name :string;
  collection_zone_code: string;
  collection_zone_name: string;
  collector_code: string;
  collector_name: string;
  inspector_code: string;
  inspector_name: string;
  sales_district :string;
sales_region :string;
late_payment_grace_period :number;
late_payment_penalty_rate 	:number;
  effective_interest_rate :number;
  effective_interest_rate_monthly: number;
  hire_purchase_interest_rate_monthly: number;
sales_commission :number;	 
sales_activity_code :string;
sales_activity_name :string;
referrer_name :string;
interest_calculation_method :string;
discount_calculation_method :string;
external_referrer_commission 	:number;
other_expenses :number;
remarks :string;
paymentItems: { id: number; paidBy: string; label: string; hasTax: boolean; amount: number; discount: number; }[];
  
}

export interface SalesInstallmentContractItem extends SalesInstallmentContractFormData {
  id: number;
  status: 'pending' | 'completed' | 'cancelled';
  grand_total: number;
}

// ─── Credit Request Types ───────────────────────────────────────────────────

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
	bookingNo: string;
	bookingAmount?: number;
	bookingDate?: string;
	previousCreditRequestNo: string;
	applicationType: CreditRequestApplicationType;
	financeCompany: string;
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
	vehicleUserType?: 'self' | 'other';
	vehicleUserPhone?: string;
	vehicleUserRelation?: string;
	vehicleUserLocation?: string;
	carStatus: CarStatus;
	cashPriceWithVat: number;
	cashPriceBeforeVat: number;
	cashPriceVat: number;
	downPaymentWithVat: number;
	downPaymentBeforeVat: number;
	downPaymentVat: number;
	paymentDueDay?: number;
	installmentType?: 'monthly' | 'yearly';
	prepaidInstallment?: number;
	netAmountToPay?: number;
	referralFee?: number;
	paymentType?: string;
	paymentAmount?: number;
	registrationType?: 'shop' | 'self';
	registrationYears?: number;
	registrationPrice?: number;
	registrationInsuranceType?: string;
	insuranceType?: 'shop' | 'self';
	insuranceYears?: number;
	lostCarInsuranceType?: string;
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
    riskLevel: string;
    approvalMethod: string;
    approvalApprovalStatus: string;
    helpDownPaymentApproverId?: string;
    helpDownPaymentApproverName?: string;
}

export const createEmptySalesInstallmentCreditRequestForm = (): SalesInstallmentCreditRequestFormData => ({
	branch_id: 0,
	branchCode: '',
	branchName: '',
	requestDate: new Date().toISOString().split('T')[0] ?? '',
	creditRequestNo: '',
	bookingNo: '',
	bookingAmount: 0,
	bookingDate: '',
	previousCreditRequestNo: '',
	applicationType: 'credit_sale',
	financeCompany: '',
    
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
	vehicleUserType: 'self',
	vehicleUserPhone: '',
	vehicleUserRelation: '',
	vehicleUserLocation: '',
	carStatus: 'new',
	cashPriceWithVat: 0,
	cashPriceBeforeVat: 0,
	cashPriceVat: 0,
	downPaymentWithVat: 0,
	downPaymentBeforeVat: 0,
	downPaymentVat: 0,
	paymentDueDay: 1,
	installmentType: 'monthly',
	prepaidInstallment: 0,
	netAmountToPay: 0,
	referralFee: 0,
	paymentType: '',
	paymentAmount: 0,
	registrationType: 'shop',
	registrationYears: 1,
	registrationPrice: 0,
	insuranceType: 'shop',
	insuranceYears: 1,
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
    riskLevel: '',
    approvalMethod: '',
    approvalApprovalStatus: '',
    helpDownPaymentApproverId: '',
    helpDownPaymentApproverName: '',
});

