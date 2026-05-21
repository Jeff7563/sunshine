export interface IncomeRangeFormData {
  income_group_code: string | number;
  income_from: number;
  income_to: number;
  score: number;
  is_active?: boolean;
}

export interface IncomeRangeFormState {
  income_group_code: string | number;
  income_from: number | string;
  income_to: number | string;
  score: number | string;
  is_active?: boolean;
}

export interface IncomeRangeResult extends IncomeRangeFormData {
  id: number;
  income_from: number;
  income_to: number;
  score: number;
  is_active?: boolean;
}

export type IncomeRangeItem = IncomeRangeResult;
