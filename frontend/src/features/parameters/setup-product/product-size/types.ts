export interface SizeItem {
  id: number;
  size_id: number;
  size_cc: string;
  remark?: string;
  is_active?: boolean;
  isActive?: boolean;
}

export interface SizeFormData {
  size_cc: string;
  remark: string;
  is_active?: boolean;
}

export interface SizeApiResponse {
  size_id: number;
  size_cc: string;
  remark?: string;
}

export interface SizeApiPayload {
  size_cc: string;
  remark: string;
}
