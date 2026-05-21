export interface MaritalStatus {
  id: string;
  code: string;
  description: string;
  score: number;
  is_active: boolean;
}

export interface MaritalStatusForm {
  code: string;
  description: string;
  score: number | string;
  is_active: boolean;
}