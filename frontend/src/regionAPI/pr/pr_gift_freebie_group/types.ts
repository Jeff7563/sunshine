export interface FreebieGroupItem {
  id: number;
  group_id: number;
  group_code: string;
  group_name: string;
  group_remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface FreebieGroupFormData {
  group_code: string;
  group_name: string;
  group_remark: string;
  is_active: boolean;
}

export interface FreebieGroupApiResponse {
  group_id: number;
  group_code: string;
  group_name: string;
  group_remark?: string;
  is_active: boolean;
}

export interface FreebieGroupApiPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
