export type EmailStatusSortMode = 'date' | 'machine';

export type EmailStatusViewMode = 'dashboard' | 'inquiry';

export interface EmailStatusFilters {
  branchCode: string;
  branchName: string;
  machineCode: string;
  machineName: string;
  dateFrom: string;
  dateTo: string;
}

export interface EmailStatusRow {
  id: number;
  branch: string;
  branch_code: string;
  time: string;
  deposit_amount: number;
  account: string;
  sender: string;
  payment_date: string;
  machine_code: string;
}

export interface EmailStatusSummary {
  deposit_amount: number;
  record_count: number;
}

export interface EmailStatusInquiryHistoryItem {
  id: number;
  inquiry_date: string;
  branch_code: string;
  branch_name: string;
  machine_code: string;
  machine_name: string;
  date_from: string;
  date_to: string;
  total_deposit: number;
  inquiry_by: string;
  inquiry_by_name: string;
  created_at: string;
  status: 'completed' | 'pending';
}

export interface EmailStatusState {
  filters: EmailStatusFilters;
  sortMode: EmailStatusSortMode;
  hasSearched: boolean;
  loading: boolean;
  rows: EmailStatusRow[];
  summary: EmailStatusSummary | null;
}
