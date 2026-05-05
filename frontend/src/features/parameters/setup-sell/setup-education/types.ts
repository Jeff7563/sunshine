export interface EducationFormData {
  education_name: string;
}

export interface EducationResult extends EducationFormData {
  id: number;
}

export type EducationItem = EducationResult;
