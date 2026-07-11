export type PaymentStatusSortMode = 'date' | 'machine';

export type PaymentStatusViewMode = 'dashboard' | 'inquiry';

export interface PaymentStatusFilters {
  branchCode: string;
  branchName: string;
  machineCode: string;
  machineName: string;
  dateFrom: string;
  dateTo: string;
}

export interface PaymentStatusRow {
  id: number;
  branch: string;
  branch_code: string;
  brought_forward: number;
  cashier_name: string;
  received_amount: number;
  deposit_amount: number;
  time: string;
  balance_carried: number;
  payment_date: string;
  machine_code: string;
}

export interface PaymentStatusSummary {
  brought_forward: number;
  received_amount: number;
  deposit_amount: number;
  balance_carried: number;
}

export interface PaymentStatusInquiryHistoryItem {
  id: number;
  inquiry_date: string;
  branch_code: string;
  branch_name: string;
  machine_code: string;
  machine_name: string;
  date_from: string;
  date_to: string;
  total_received: number;
  inquiry_by: string;
  inquiry_by_name: string;
  created_at: string;
  status: 'completed' | 'pending';
}

export interface PaymentStatusState {
  filters: PaymentStatusFilters;
  sortMode: PaymentStatusSortMode;
  hasSearched: boolean;
  loading: boolean;
  rows: PaymentStatusRow[];
  summary: PaymentStatusSummary | null;
}
