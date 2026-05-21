export interface CustomerGrade {
  id: number;
  code: string;
  name: string;
  allow_credit: boolean;
  remark: string;
  is_active: boolean;
}

export interface CustomerGradeFormData {
  code: string;
  name: string;
  allow_credit: boolean;
  remark: string;
  is_active: boolean;
}