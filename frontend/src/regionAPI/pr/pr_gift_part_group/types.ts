export interface PartGroupItem {
  id: number;
  group_id: number;
  group_code: string;
  group_name: string;
  group_remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface PartGroupFormData {
  group_code: string;
  group_name: string;
  group_remark: string;
  is_active: boolean;
}

export interface PartGroupApiResponse {
  group_id: number;
  group_code: string;
  group_name: string;
  group_remark?: string;
  is_active: boolean;
}

export interface PartGroupApiPayload {
  group_code: string;
  group_name: string;
  group_remark?: string;
  is_active?: boolean;
}
