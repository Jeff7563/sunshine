export interface SlExpenseEntryFormData {
  expense_code: string;
  percent_from: number;
  percent_to: number;
  score: number;
  is_active?: boolean;
}

export interface SlExpenseEntryRecord extends SlExpenseEntryFormData {
  id: number;
}
