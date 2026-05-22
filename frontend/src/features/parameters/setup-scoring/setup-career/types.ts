export interface CareerFormData {
  career_name: string;
  score: number | '';
  is_active?: boolean;
}

export interface CareerResult extends CareerFormData {
  id: number;
}

export type CareerItem = CareerResult;
