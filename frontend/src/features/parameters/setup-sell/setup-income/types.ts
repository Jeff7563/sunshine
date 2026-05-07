export interface IncomeRangeFormData {
  income_group_code: string;
  income_from: number;
  income_to: number;
  score: number;
}

export interface IncomeRangeFormState {
  income_group_code: string;
  income_from: number | string;
  income_to: number | string;
  score: number | string;
}

export interface IncomeRangeResult extends IncomeRangeFormData {
  id: number;
  income_from: number;
  income_to: number;
  score: number;
}

export type IncomeRangeItem = IncomeRangeResult;
