export interface GradeItem {
  id: number;
  grade_id: number;
  grade_name: string;
  grade_description?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface GradeFormData {
  grade_name: string;
  grade_description: string;
  is_active: boolean;
}

export interface GradeApiResponse {
  grade_id: number;
  grade_name: string;
  grade_description?: string;
  is_active: boolean;
}

export interface GradeApiPayload {
  grade_name: string;
  grade_description: string;
  is_active: boolean;
}
