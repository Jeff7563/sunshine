export interface CareerFormData {
  career_name: string;
  score: number;
}

export interface CareerResult extends CareerFormData {
  id: number;
}

export type CareerItem = CareerResult;
