export interface StatusItem {
  id: number;
  statusCode: string;
  statusName: string;
  note?: string;
  isActive?: boolean;
}

export interface StatusFormData {
  statusCode: string;
  statusName: string;
  note: string;
  isActive: boolean;
}

export interface StatusApiResponse {
  status_id: number;
  status_code?: string;
  status_name: string;
  remark?: string;
  is_active: boolean;
}

export interface StatusApiPayload {
  status_code: string;
  status_name: string;
  remark: string;
  is_active: boolean;
}
