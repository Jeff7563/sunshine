export interface RejectionReasonFormData {
  reason_code: string;
  name: string;
  description: string;
  is_active?: boolean;
}

export interface RejectionReasonResult extends RejectionReasonFormData {
  id: number;
}

export type RejectionReasonItem = RejectionReasonResult;
