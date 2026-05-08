export interface SizeItem {
  id: number;
  size_id: number;
  size_cc: string;
  remark?: string;
}

export interface SizeFormData {
  size_cc: string;
  remark: string;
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
