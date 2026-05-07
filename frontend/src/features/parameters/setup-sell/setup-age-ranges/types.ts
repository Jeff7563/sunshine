export interface AgeRangeFormData {
  age_group_code: string;
  age_from: number;
  age_to: number;
  score: number;
}

export interface AgeRangeFormState {
  age_group_code: string;
  age_from: number | string;
  age_to: number | string;
  score: number | string;
}

export interface AgeRangeResult extends AgeRangeFormData {
  id: number;
}

export type AgeRangeItem = AgeRangeResult;
