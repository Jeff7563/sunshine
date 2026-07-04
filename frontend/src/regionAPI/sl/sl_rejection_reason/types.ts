export interface SlRejectionReasonFormData {
  reason_code: string;
  name: string;
  description: string;
  is_active?: boolean;
}

export interface SlRejectionReasonRecord extends SlRejectionReasonFormData {
  id: number;
}

export type RejectionReasonFormData = SlRejectionReasonFormData;
export type RejectionReasonItem = SlRejectionReasonRecord;
export type RejectionReasonResult = SlRejectionReasonRecord;
