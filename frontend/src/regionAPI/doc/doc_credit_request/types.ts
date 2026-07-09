export interface DocCreditUpsertPayload {
  credit_request_id: number;
  credit_request_no: string;
  request_date: string;
  previous_credit_request_no?: string;
  application_type: string;
  approval_status: string;
  branch_code?: string;
  branch_name?: string;
  salesperson_id?: string;
  salesperson_name?: string;
  customer_id?: number;
  customer_code?: string;
  customer_name?: string;
  first_name?: string;
  last_name?: string;
  finance_company?: string;
  credit_approval_no?: string;
  credit_approver_id?: string;
  credit_approver_name?: string;
  rejection_reason?: string;
  max_credit_score?: string;
  credit_score?: string;
  approval_credit_score?: string;
  product_type?: string;
  brand?: string;
  model?: string;
  variant?: string;
  color?: string;
  size?: string;
  vehicle_user?: string;
  car_status?: string;
  cash_price_before_vat: number;
  cash_price_with_vat: number;
  down_payment_before_vat: number;
  down_payment_with_vat: number;
  principal_before_vat: number;
  principal_with_vat: number;
  installment_months: number;
  installment_terms: number;
  interest_rate: number;
  interest_rate_period: string;
  hire_purchase_interest_rate: number;
  total_interest: number;
  installment_price_before_vat: number;
  installment_per_term_before_vat: number;
  installment_price_with_vat: number;
  installment_per_term_with_vat: number;
  vat_rate: number;
  late_fee_rate: number;
  grace_period_days: number;
  round_type: string;
  principal_summary: number;
  vat_summary: number;
  interest_summary: number;
  contract_total: number;
  remarks?: string;
  company_os_id?: number;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
  guarantors: DocCreditRequestGuarantor[];
  collaterals: DocCreditRequestCollateral[];
}

export type DocCreditRequest = DocCreditUpsertPayload;

export interface DocCreditRequestGuarantorRecord {
  guarantor_id: number;
  credit_request_id: number;
  code?: string;
  name?: string;
  relation?: string;
}

export type DocCreditRequestGuarantor = DocCreditRequestGuarantorRecord;

export interface DocCreditRequestCollateralRecord {
  collateral_id: number;
  credit_request_id: number;
  code?: string;
  detail?: string;
  note?: string;
}

export type DocCreditRequestCollateral = DocCreditRequestCollateralRecord;

export interface CreateCreditRequestInputRecord {
  credit_request_no: string;
  request_date: string;
  previous_credit_request_no?: string;
  application_type: string;
  branch_code?: string;
  branch_name?: string;
  salesperson_id?: string;
  salesperson_name?: string;
  customer_id?: number;
  customer_code?: string;
  customer_name?: string;
  first_name?: string;
  last_name?: string;
  finance_company?: string;
  credit_approval_no?: string;
  credit_approver_id?: string;
  credit_approver_name?: string;
  rejection_reason?: string;
  max_credit_score?: string;
  credit_score?: string;
  approval_credit_score?: string;
  product_type?: string;
  brand?: string;
  model?: string;
  variant?: string;
  color?: string;
  size?: string;
  vehicle_user?: string;
  car_status?: string;
  cash_price_before_vat: string;
  cash_price_with_vat: string;
  down_payment_before_vat: string;
  down_payment_with_vat: string;
  principal_before_vat: string;
  principal_with_vat: string;
  installment_months: number;
  installment_terms: number;
  interest_rate: string;
  interest_rate_period: string;
  hire_purchase_interest_rate: string;
  total_interest: string;
  installment_price_before_vat: string;
  installment_per_term_before_vat: string;
  installment_price_with_vat: string;
  installment_per_term_with_vat: string;
  vat_rate: string;
  late_fee_rate: string;
  grace_period_days: number;
  round_type: string;
  principal_summary: string;
  vat_summary: string;
  interest_summary: string;
  contract_total: string;
  remarks?: string;
  guarantors: CreateGuarantorInput[];
  collaterals: CreateCollateralInput[];
}

export type CreateCreditRequestInput = CreateCreditRequestInputRecord;

export interface CreateGuarantorInputRecord {
  code?: string;
  name?: string;
  relation?: string;
}

export type CreateGuarantorInput = CreateGuarantorInputRecord;

export interface CreateCollateralInputRecord {
  code?: string;
  detail?: string;
  note?: string;
}

export type CreateCollateralInput = CreateCollateralInputRecord;


