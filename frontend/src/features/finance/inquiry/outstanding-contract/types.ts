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

export type ViewMode = 'dashboard' | 'inquiry';

export interface InquiryHistoryItem {
  id: number;
  inquiry_date: string;
  contract_no: string;
  customer_id: string;
  customer_name: string;
  branch: string;
  remaining_balance: number;
  inquiry_by: string;
  inquiry_by_name: string;
  created_at: string;
  status: 'completed' | 'pending';
}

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

export interface BuyerDetailsData {
  customer_id: string;
  group: string;
  grade: string;
  birth_date: string;
  nickname: string;
  id_card_type: string;
  id_card_no: string;
  id_issued_by: string;
  id_issue_date: string;
  id_expiry_date: string;
  age: number;
  occupation: string;
  workplace: string;
  credit_limit: number;
  member_no: string;
  mobile: string;
  monthly_income: number;
  special_annual_income: number;
  mailing_address_code: string;
  remarks: string;
  address_remarks: string;
}

export interface BuyerAddressRow {
  id: number;
  address_no: string;
  house_no: string;
  soi: string;
  road: string;
  village: string;
  sub_district: string;
  district: string;
  province: string;
  postal_code: string;
}

export interface GuarantorListRow {
  id: number;
  guarantor_no: string;
  customer_id: string;
  title: string;
  first_name: string;
  last_name: string;
  relationship: string;
}

export interface GuarantorPersonalData {
  group: string;
  grade: string;
  birth_date: string;
  nickname: string;
  id_card_type: string;
  id_card_no: string;
  id_issued_by: string;
  id_issue_date: string;
  id_expiry_date: string;
  age: number;
  occupation: string;
  workplace: string;
  credit_limit: number;
  member_no: string;
  mobile: string;
  monthly_income: number;
  special_annual_income: number;
  mailing_address_code: string;
  remarks: string;
  address_remarks: string;
}

export interface GuarantorRecord extends GuarantorListRow, GuarantorPersonalData {
  addresses: BuyerAddressRow[];
}

export interface GuarantorTabData {
  contract_no: string;
  branch: string;
  guarantors: GuarantorRecord[];
}

export interface StatusChangeRow {
  id: number;
  change_date: string;
  from_status: string;
  to_status: string;
  from_collector: string;
  to_collector: string;
  changed_by: string;
  remarks: string;
}

export interface StatusChangeTabData {
  contract_no: string;
  branch: string;
  rows: StatusChangeRow[];
}

export interface OtherDebtorRow {
  id: number;
  other_debtor_contract_no: string;
  contract_no: string;
  branch: string;
  setup_amount: number;
  paid_amount: number;
  remaining_balance: number;
  pending_cheque: number;
  net_after_cheque: number;
  outstanding_for: string;
  payment_detail: string;
}

export interface OtherDebtorPaymentRow {
  id: number;
  other_debtor_contract_no: string;
  receipt_no: string;
  tax_invoice_no: string;
  payment_date: string;
  paid_by: string;
  paid_amount: number;
  record_date: string;
  contract_status: string;
  cancel_date: string;
}

export interface OtherDebtorTabData {
  contract_no: string;
  debtors: OtherDebtorRow[];
  payments: OtherDebtorPaymentRow[];
}

export interface CollectionTrackingRow {
  id: number;
  contract_no: string;
  sequence_no: number;
  contact_date: string;
  contact_name: string;
  contact_type: string;
  recorder_code: string;
  record_date: string;
  remarks: string;
}

export interface CollectionTabData {
  contract_no: string;
  rows: CollectionTrackingRow[];
}

export interface LegalCaseRow {
  id: number;
  litigation_account_no: string;
  black_case_no: string;
  case_file_date: string;
  sub_status: string;
  details: string;
  case_officer: string;
  case_close_no: string;
  red_case_no: string;
  case_close_date: string;
  close_reason_code: string;
  close_details: string;
}

export interface LegalTabData {
  contract_no: string;
  rows: LegalCaseRow[];
}

export interface SuspensionScheduleRow {
  id: number;
  installment_no: number;
  due_date: string;
  installment_amount: number;
  installment_tax: number;
  installment_value: number;
  paid_amount: number;
  principal: number;
  interest: number;
  invoice_no: string;
  invoice_date: string;
}

export interface SuspensionDetails {
  method: string;
  sequence_no: number;
  request_date: string;
  approval_no: string;
  approver: string;
  suspension_months: number;
  first_installment_due: string;
  due_after_suspension: string;
  start_installment_no: number;
  end_installment_no: number;
  requested_amount: number;
  remarks: string;
}

export interface SuspensionTabData {
  contract_no: string;
  details: SuspensionDetails;
  before_suspension: SuspensionScheduleRow[];
  current_schedule: SuspensionScheduleRow[];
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
  buyerDetails: BuyerDetailsData | null;
  buyerAddresses: BuyerAddressRow[];
  guarantorTabData: GuarantorTabData | null;
  statusChangeTabData: StatusChangeTabData | null;
  otherDebtorTabData: OtherDebtorTabData | null;
  collectionTabData: CollectionTabData | null;
  legalTabData: LegalTabData | null;
  suspensionTabData: SuspensionTabData | null;
}
