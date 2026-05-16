export interface ExpenseEntryFormData {
  expense_code: string;
  percent_from: number;
  percent_to: number;
  score: number;
  is_active?: boolean;
}

export interface ExpenseEntryFormState {
  expense_code: string;
  percent_from: string | number;
  percent_to: string | number;
  score: string | number;
  is_active: boolean;
}

export interface ExpenseEntryResult extends ExpenseEntryFormData {
  id: number;
}

export type ExpenseEntryItem = ExpenseEntryResult;
