export interface ReturnTypeItem {
  id: number;
  return_type_id: number;
  return_type_code: string;
  return_type_name: string;
  return_type_remarks?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface ReturnTypeFormData {
  return_type_code: string;
  return_type_name: string;
  return_type_remarks: string;
  is_active: boolean;
}

export interface ReturnTypeApiResponse {
  return_type_id: number;
  return_type_code: string;
  return_type_name: string;
  return_type_remarks?: string;
  is_active: boolean;
}

export interface ReturnTypeApiPayload {
  return_type_code: string;
  return_type_name: string;
  return_type_remarks: string;
  is_active: boolean;
}
