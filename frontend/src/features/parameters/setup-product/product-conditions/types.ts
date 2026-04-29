export interface ConditionItem {
  id: number;
  condCode: string;
  condName: string;
  note?: string;
  isActive?: boolean;
}

export interface ConditionFormData {
  condCode: string;
  condName: string;
  note: string;
  isActive: boolean;
}

export interface ConditionApiResponse {
  cond_id: number;
  cond_code?: string;
  cond_name: string;
  remark?: string;
  is_active: boolean;
}

export interface ConditionApiPayload {
  cond_code: string;
  cond_name: string;
  remark: string;
  is_active: boolean;
}
