export interface SalesTypeItem {
  sales_type_id: number;
  sales_type_code: string;
  sales_type_name: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface SalesTypeFormData {
  sales_type_code: string;
  sales_type_name: string;
  remark: string;
  is_active: boolean;
}
