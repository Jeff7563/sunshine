export interface ConditionItem {
  id?: number;
  cond_id: number;
  cond_name: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface ConditionFormData {
  cond_name: string;
  is_active: boolean;
}

export interface ConditionApiResponse {
  cond_id: number;
  cond_name: string;
  is_active: boolean;
}

export interface ConditionApiPayload {
  cond_name: string;
  is_active: boolean;
}
