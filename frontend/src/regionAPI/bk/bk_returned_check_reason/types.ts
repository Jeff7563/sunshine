export interface BkReturnedCheckReason {
  returned_check_reason_id: number;
  id: number;
  returned_check_code: string;
  description: string;
  remarks?: string;
  is_active: boolean;
}

export interface BkReturnedCheckReasonFormData {
  returned_check_code: string;
  description: string;
  remarks?: string;
  is_active: boolean;
}

export type ReturnedCheckReasonFormData = BkReturnedCheckReasonFormData;
export type ReturnedCheckReason = BkReturnedCheckReason;
