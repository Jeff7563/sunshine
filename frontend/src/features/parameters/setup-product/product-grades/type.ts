export interface GradeItem {
  id: number;
  gradeCode: string;
  gradeName: string;
  description?: string;
  isActive?: boolean;
}

export interface GradeFormData {
  gradeCode: string;
  gradeName: string;
  description: string;
  isActive: boolean;
}
