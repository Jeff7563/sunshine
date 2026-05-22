export interface AgeRangeFormData {
  age_group_code: string | number;
  age_from: number;
  age_to: number;
  score: number;
  is_active?: boolean;
}

export interface AgeRangeFormState {
  age_group_code: string | number;
  age_from: number | string;
  age_to: number | string;
  score: number | string;
  is_active?: boolean;
}

export interface AgeRangeResult extends AgeRangeFormData {
  id: number;
  is_active?: boolean;
}

export type AgeRangeItem = AgeRangeResult;
