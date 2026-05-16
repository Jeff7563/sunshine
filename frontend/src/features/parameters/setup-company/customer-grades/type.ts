export interface CustomerGrade {
  id: number;
  grade: string;
  details: string;
  shouldGrantCredit: boolean;
  remarks: string;
}

export interface CustomerGradeFormData {
  grade: string;
  details: string;
  shouldGrantCredit: boolean;
  remarks: string;
}