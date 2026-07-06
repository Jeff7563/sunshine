export interface PendingFreebieStatusItem {
  id: number;
  pending_freebie_status_id: number;
  pending_freebie_status_code: string;
  pending_freebie_status_name: string;
  pending_freebie_status_remarks?: string;
  is_active?: boolean;
  isActive?: boolean;
}

export interface PendingFreebieStatusFormData {
  pending_freebie_status_code: string;
  pending_freebie_status_name: string;
  pending_freebie_status_remarks: string;
  is_active: boolean;
}
