export interface ProductGroupItem {
  id: number;
  group_id: number;
  group_code: string;
  group_name: string;
  group_remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface ProductGroupFormData {
  group_code: string;
  group_name: string;
  group_remark: string;
  is_active: boolean;
}

export interface ProductGroupApiResponse {
  group_id: number;
  group_code: string;
  group_name: string;
  group_remark?: string;
  is_active: boolean;
}

export interface ProductGroupApiPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
