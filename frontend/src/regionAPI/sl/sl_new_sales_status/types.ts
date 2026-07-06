export interface SalesStatusItem {
  id: number;
  sales_status_id: number;
  sales_status_code: string;
  sales_status_name: string;
  sales_status_remarks?: string;
  is_active?: boolean;
  isActive?: boolean;
}

export interface SalesStatusFormData {
  sales_status_code: string;
  sales_status_name: string;
  sales_status_remarks: string;
  is_active: boolean;
}
