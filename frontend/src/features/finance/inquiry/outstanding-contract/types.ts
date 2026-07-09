export type OutstandingContractTabId =
  | 'outstanding'
  | 'product'
  | 'contract'
  | 'payments'
  | 'buyer'
  | 'guarantor'
  | 'status-change'
  | 'other-debtor'
  | 'collection'
  | 'legal'
  | 'suspension';

export interface OutstandingSearchFilters {
  customer_id: string;
  contract_no: string;
  chassis_no: string;
  license_plate: string;
  show_bad_debt: boolean;
}

export interface PurchaseRow {
  id: number;
  contract_no: string;
  customer_id: string;
  debtor_type: string;
  branch: string;
  sale_date: string;
  sale_price: number;
  paid_amount: number;
  remaining_balance: number;
  flag?: string;
}

export interface GuaranteeRow {
  id: number;
  contract_no: string;
  buyer_id: string;
  buyer_first_name: string;
  buyer_last_name: string;
  chassis_no: string;
  sale_date: string;
  remaining_balance: number;
}

export interface VehicleProductDetails {
  contract_no: string;
  branch: string;
  chassis_no: string;
  license_plate: string;
  insurance_policy_no: string;
  compulsory_insurance_no: string;
  brand: string;
  color: string;
  manufacturing_year: string;
  key_no: string;
  engine_no: string;
  registration_date: string;
  insurance_start_date: string;
  compulsory_start_date: string;
  model: string;
  size_cc: string;
  creditor_company: string;
  reference_no: string;
  registration_fee: number;
  registration_expiry_date: string;
  insurance_expiry_date: string;
  compulsory_expiry_date: string;
  body_type: string;
  condition: string;
  product_type: string;
  registration_renewal_date: string;
}

export interface ContractDetailsData {
  as_of_date: string;
  contract_no: string;
  branch: string;
  contract_date: string;
  selling_price: number;
  paid_amount: number;
  remaining_balance: number;
  hire_purchase_price: number;
  hire_purchase_price_alt: number;
  interest_rate: number;
  cheque_collection: number;
  last_payment_date: string;
  last_payment_amount: number;
  down_payment: number;
  down_payment_paid: number;
  outstanding_down_payment: number;
  outstanding_installment_amount: number;
  outstanding_from_installment: string;
  outstanding_to_installment: string;
  outstanding_installments: number;
  installment_amount: number;
  report_as_of_date: string;
  due_date: string;
  other_outstanding: number;
  registration_expiry_date: string;
  contract_status: string;
  total_installments: number;
  penalty_calc_method: string;
  payment_method: string;
  cash_discount_calc_method: string;
  late_penalty_rate: number;
  allowed_delay_days: number;
  contract_print_address: string;
  credit_officer: string;
  bill_collector: string;
  checker: string;
  contract_grade: string;
  user_id: string;
  salesperson: string;
  seizure_date: string;
  remarks: string;
}

export interface AccessoryRow {
  id: number;
  code: string;
  name: string;
  unit_price: number;
  quantity: number;
  total_price: number;
}

export interface PaymentListRow {
  id: number;
  receipt_no: string;
  receipt_date: string;
  paid_by: string;
  paid_for: string;
  cheque_no: string;
  cheque_date: string;
  reference_no: string;
  debtor_deduction: number;
  discount: number;
  penalty_paid: number;
  penalty_discount: number;
}

export interface PaymentListSummary {
  contract_no: string;
  branch: string;
  sale_price: number;
  paid_amount: number;
  remaining_balance: number;
  pending_cheque: number;
  net_after_cheque: number;
}

export interface OutstandingContractState {
  filters: OutstandingSearchFilters;
  activeTab: OutstandingContractTabId;
  hasSearched: boolean;
  loading: boolean;
  customerTitle: string;
  customerFirstName: string;
  customerLastName: string;
  purchaseRows: PurchaseRow[];
  guaranteeRows: GuaranteeRow[];
  productDetails: VehicleProductDetails | null;
  accessories: AccessoryRow[];
  contractDetails: ContractDetailsData | null;
  paymentListRows: PaymentListRow[];
  paymentListSummary: PaymentListSummary | null;
}
