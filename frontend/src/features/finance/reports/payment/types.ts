export type PaymentReportFormat = 'one_line' | 'all_items' | 'summary_by_payment';
export type PaymentDateCriteria = 'receipt_date' | 'actual_pay_date';
export type PaymentReportPrinter = 'dot_matrix' | 'laser';
export type PaymentReportSortBy =
  | 'temp_receipt'
  | 'receipt_date'
  | 'deposit_date'
  | 'contract_no'
  | 'receipt'
  | 'check_date'
  | 'receiving_branch';
export type PaymentSystemSummary =
  | 'finance_001_009'
  | 'parts_ic'
  | 'service_sv'
  | 'other_ar'
  | 'finance_gt009'
  | 'ic_sv_ar'
  | 'all';
export type PaymentTypeFilter = 'cash' | 'credit' | 'all';

export interface PaymentByReceiptDateFilters {
  branchCode: string;
  branchName: string;
  branchAccountCode: string;
  branchAccountName: string;
  dateFrom: string;
  dateTo: string;
  paidByCode: string;
  paidByName: string;
  paidForCode: string;
  paidForName: string;
  recordedByCode: string;
  recordedByName: string;
  customerGroupCode: string;
  customerGroupName: string;
  financeCompanyCode: string;
  financeCompanyName: string;
  collectorCode: string;
  collectorName: string;
  showFinanceCustomerName: boolean;
  onlyOnBehalf: boolean;
  reportFormat: PaymentReportFormat;
  dateCriteria: PaymentDateCriteria;
  printer: PaymentReportPrinter;
  sortBy: PaymentReportSortBy;
  systemSummary: PaymentSystemSummary;
  paymentType: PaymentTypeFilter;
}

export interface PaymentByReceiptDateRow {
  id: number;
  branch: string;
  receiptNo: string;
  receiptDate: string;
  payDate: string;
  contractNo: string;
  customerName: string;
  paidBy: string;
  paidFor: string;
  amount: number;
  paymentType: string;
  recordedBy: string;
}

export type PaymentRecordReportFormat = 'all_items' | 'summary_by_payment';
export type PaymentRecordSortBy =
  | 'date_receipt_no'
  | 'receipt'
  | 'reference_no'
  | 'check_date'
  | 'deposit_date'
  | 'receiving_branch'
  | 'contract_no';

export interface PaymentByRecordDateFilters {
  branchCode: string;
  branchName: string;
  branchAccountCode: string;
  branchAccountName: string;
  recordDateFrom: string;
  recordDateTo: string;
  paidByCode: string;
  paidByName: string;
  paidForCode: string;
  paidForName: string;
  recordedByCode: string;
  recordedByName: string;
  customerGroupCode: string;
  customerGroupName: string;
  collectorCode: string;
  collectorName: string;
  onlyOnBehalf: boolean;
  reportFormat: PaymentRecordReportFormat;
  printer: PaymentReportPrinter;
  sortBy: PaymentRecordSortBy;
}

export interface PaymentByRecordDateRow {
  id: number;
  branch: string;
  recordDate: string;
  receiptNo: string;
  referenceNo: string;
  contractNo: string;
  customerName: string;
  paidBy: string;
  paidFor: string;
  amount: number;
  recordedBy: string;
  receivingBranch: string;
}

export type PaymentContractSortBy = 'receipt_no' | 'payment_date' | 'cheque_no' | 'cheque_date';
export type PaymentContractSalesType =
  | 'cash_credit'
  | 'hire_purchase'
  | 'finance_sale'
  | 'wholesale_agent'
  | 'accessory_sale'
  | 'other_debtors';

export interface PaymentByContractNoFilters {
  contractNo: string;
  contractBranch: string;
  customerName: string;
  sortBy: PaymentContractSortBy;
  salesType: PaymentContractSalesType;
  printer: PaymentReportPrinter;
}

export interface PaymentByContractNoRow {
  id: number;
  contractNo: string;
  receiptNo: string;
  paymentDate: string;
  chequeNo: string;
  chequeDate: string;
  paidBy: string;
  paidFor: string;
  amount: number;
  salesType: string;
}

export type PaymentCustomerSortBy = 'receipt_no' | 'contract_no' | 'payment_date' | 'cheque_date';

export interface PaymentByCustomerFilters {
  customerCode: string;
  customerName: string;
  sortBy: PaymentCustomerSortBy;
  printer: PaymentReportPrinter;
}

export interface PaymentByCustomerRow {
  id: number;
  customerCode: string;
  customerName: string;
  contractNo: string;
  receiptNo: string;
  paymentDate: string;
  chequeDate: string;
  paidBy: string;
  paidFor: string;
  amount: number;
}

export type PaymentAfterCurrentDateType = 'record_date' | 'payment_date';
export type PaymentAfterCurrentSortBy =
  | 'temp_receipt'
  | 'receipt'
  | 'receipt_date'
  | 'check_date'
  | 'deposit_date'
  | 'receiving_branch';

export interface PaymentAfterCurrentDateFilters {
  branchCode: string;
  branchName: string;
  branchAccountCode: string;
  branchAccountName: string;
  dateFrom: string;
  paidByCode: string;
  paidByName: string;
  paidForCode: string;
  paidForName: string;
  recordedByCode: string;
  recordedByName: string;
  onlyOnBehalf: boolean;
  reportFormat: PaymentRecordReportFormat;
  dateType: PaymentAfterCurrentDateType;
  printer: PaymentReportPrinter;
  sortBy: PaymentAfterCurrentSortBy;
}

export interface PaymentAfterCurrentDateRow {
  id: number;
  branch: string;
  tempReceiptNo: string;
  receiptNo: string;
  recordDate: string;
  paymentDate: string;
  receiptDate: string;
  checkDate: string;
  depositDate: string;
  receivingBranch: string;
  paidBy: string;
  paidFor: string;
  amount: number;
  recordedBy: string;
}

export type PaymentBillDateCriteria = 'receipt_date' | 'record_date' | 'cancel_date' | 'actual_pay_date';
export type PaymentBillCategory =
  | 'booking'
  | 'cash_vehicle'
  | 'installment_vehicle'
  | 'spare_parts'
  | 'finance_sale'
  | 'agent_wholesale'
  | 'finance_commission'
  | 'registration_insurance'
  | 'other_debtors'
  | 'deposit'
  | 'service_fee'
  | 'prepaid_refund';

export type PaymentBillCategoryFlags = Record<PaymentBillCategory, boolean>;

export interface PaymentByBillReceiptDateFilters {
  branchCode: string;
  branchName: string;
  dateFrom: string;
  dateTo: string;
  paymentCategories: PaymentBillCategoryFlags;
  dateCriteria: PaymentBillDateCriteria;
  printer: PaymentReportPrinter;
}

export interface PaymentByBillReceiptDateRow {
  id: number;
  branch: string;
  receiptNo: string;
  receiptDate: string;
  recordDate: string;
  cancelDate: string;
  paymentDate: string;
  paymentCategory: PaymentBillCategory;
  paymentCategoryLabel: string;
  paidBy: string;
  amount: number;
}
