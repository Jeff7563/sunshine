export interface GradeItem {
  id: number;
  gradeCode: string;
  gradeName: string;
  vehicleDirection: 'inbound' | 'outbound';
  description?: string;
  isActive?: boolean;
}

export interface GradeFormData {
  gradeCode: string;
  gradeName: string;
  vehicleDirection: 'inbound' | 'outbound';
  description: string;
  isActive: boolean;
}

export interface GradeApiResponse {
  group_id: number;
  group_name: string;
  account_code?: string;
  discount_limit?: number;
  purchase_discount?: number;
  is_active: boolean;
  category_id: number;
}

export interface GradeApiPayload {
  group_name: string;
  account_code: string;
  discount_limit: number;
  purchase_discount: number;
  category_id: number;
  is_active: boolean;
}
