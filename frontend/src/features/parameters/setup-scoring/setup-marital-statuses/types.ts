export interface MaritalStatus {
  id: string;
  code: string;
  description: string;
  score: number;
  isActive: boolean;
}

export interface MaritalStatusForm {
  code: string;
  description: string;
  score: number | string;
  isActive: boolean;
}