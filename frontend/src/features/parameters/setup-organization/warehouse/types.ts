export interface WarehouseItem {
  id: number;
  warehouse_id?: number;
  warehouse_code: string;
  warehouse_name: string;
  branch_id: number;
  branch_name?: string;
  company_id?: number;
  company_name?: string;
  location: string;
  is_active: boolean;
}

export interface WarehouseFormData {
  company_id?: number | string;
  branch_id?: number | string;
  warehouse_code: string;
  warehouse_name: string;
  location: string;
  is_active: boolean;
}
