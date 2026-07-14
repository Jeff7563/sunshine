export interface FreebieTypeItem {
  id: number;
  type_id: number;
  type_code: string;
  type_name: string;
  type_remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface FreebieTypeFormData {
  type_code: string;
  type_name: string;
  type_remark: string;
  is_active: boolean;
}

export interface FreebieTypeApiResponse {
  pr_freebie_type_id: number;
  pr_freebie_type_code: string;
  pr_freebie_type_name: string;
  remark?: string | null;
  is_active: boolean;
}

export interface FreebieTypeApiPayload {
  pr_freebie_type_code: string;
  pr_freebie_type_name: string;
  remark?: string;
  is_active?: boolean;
}
