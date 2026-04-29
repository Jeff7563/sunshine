export interface SizeItem {
  id: number;
  size: string;
  note?: string;
  isActive?: boolean;
}

export interface SizeFormData {
  size: string;
  note: string;
  isActive: boolean;
}

export interface SizeApiResponse {
  size_id: number;
  size_name: string;
  is_active: boolean;
  remark?: string;
}

export interface SizeApiPayload {
  size_name: string;
  is_active: boolean;
  remark?: string;
}
