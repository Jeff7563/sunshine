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
