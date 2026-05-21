export interface ReturnedCheckReason {
  returned_check_reason_id: number;
  id: number;
  returned_check_code: string;
  description: string;
  remarks?: string;
  is_active: boolean;
}

export interface ReturnedCheckReasonFormData {
  returned_check_code: string;
  description: string;
  remarks?: string;
  is_active: boolean;
}
