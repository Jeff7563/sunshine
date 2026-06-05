export type ProductDirection = 'inbound' | 'outbound';

export interface GradeItem {
  id: number;
  grade_id: number;
  grade_name: string;
  grade_description?: string;
  grade_direction?: ProductDirection;
  isActive?: boolean;
  is_active?: boolean;
}

export interface GradeFormData {
  grade_name: string;
  grade_description: string;
  grade_direction: ProductDirection;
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
