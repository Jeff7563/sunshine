export interface AccessoryTypeItem {
  id: number;
  type_id: number;
  type_code: string;
  type_name: string;
  type_group?: string;
  type_remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface AccessoryTypeFormData {
  type_code: string;
  type_name: string;
  type_group: string;
  type_remark: string;
  is_active: boolean;
}

export interface AccessoryTypeApiResponse {
  type_id: number;
  type_code: string;
  type_name: string;
  type_group?: string;
  type_remark?: string;
  is_active: boolean;
}

export interface AccessoryTypeApiPayload {
  code: string;
  name: string;
  group?: string;
  remark?: string;
  is_active?: boolean;
}
