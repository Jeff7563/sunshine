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
