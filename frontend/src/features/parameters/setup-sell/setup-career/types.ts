export interface CareerFormData {
  career_code: string;
  career_name: string;
}

export interface CareerResult extends CareerFormData {
  id: number;
}

export type CareerItem = CareerResult;
