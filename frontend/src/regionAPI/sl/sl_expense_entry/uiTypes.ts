export type {
  SlExpenseEntryFormData as ExpenseEntryFormData,
  SlExpenseEntryRecord as ExpenseEntryResult,
  SlExpenseEntryRecord as ExpenseEntryItem,
} from '@/regionAPI/sl/sl_expense_entry/types';

export interface ExpenseEntryFormState {
  expense_code: string;
  percent_from: string | number;
  percent_to: string | number;
  score: string | number;
  is_active: boolean;
}
