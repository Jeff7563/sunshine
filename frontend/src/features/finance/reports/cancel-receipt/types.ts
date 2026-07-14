export type CancelTempReceiptPrinter = 'dot_matrix' | 'laser';

export type CancelTempReceiptSortBy =
  | 'branch_code'
  | 'cheque_no'
  | 'record_date'
  | 'payment_date';

export type CancelTempReceiptDateCriteria = 'cancel_date' | 'temp_receipt_date';

export type CancelTempReceiptSystemSummary =
  | 'finance_001_009'
  | 'parts_ic'
  | 'service_sv'
  | 'other_ar'
  | 'finance_gt009'
  | 'ic_sv_ar'
  | 'all';

export interface CancelTempReceiptFilters {
  branchCode: string;
  branchName: string;
  userId: string;
  dateFrom: string;
  dateTo: string;
  paidForCode: string;
  paidForName: string;
  sortBy: CancelTempReceiptSortBy;
  printer: CancelTempReceiptPrinter;
  dateCriteria: CancelTempReceiptDateCriteria;
  systemSummary: CancelTempReceiptSystemSummary;
}

export interface CancelTempReceiptRow {
  id: number;
  branchCode: string;
  branchName: string;
  tempReceiptNo: string;
  cancelDate: string;
  tempReceiptDate: string;
  recordDate: string;
  paymentDate: string;
  chequeNo: string;
  paidFor: string;
  userId: string;
  amount: number;
}

export type CancelChequeReceiptStatus = 'not_cancelled' | 'cancelled';

export interface CancelChequeReceiptFilters {
  branchCode: string;
  branchName: string;
  userId: string;
  dateFrom: string;
  dateTo: string;
  sortBy: CancelTempReceiptSortBy;
  printer: CancelTempReceiptPrinter;
  receiptStatus: CancelChequeReceiptStatus;
}

export interface CancelChequeReceiptRow {
  id: number;
  branchCode: string;
  branchName: string;
  receiptNo: string;
  receiptDate: string;
  recordDate: string;
  paymentDate: string;
  chequeNo: string;
  userId: string;
  receiptStatus: CancelChequeReceiptStatus;
  receiptStatusLabel: string;
  amount: number;
}
