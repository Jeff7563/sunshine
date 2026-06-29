export interface StWarehouseRecord {
  id: number;
  warehouse_code: string;
  warehouse_name: string;
  main_warehouse_id: number;
  og_branch_id: number | null;
  branch_code: string;
  branch_name: string;
  location_text: string;
  warehouse_type: string;
  is_active: boolean;
  company_os_id: number | null;
  created_by: string | null;
  updated_by: string | null;
}

export interface StWarehouseUpsertPayload {
  warehouse_code: string;
  warehouse_name: string;
  main_warehouse_id: number;
  og_branch_id?: number | null;
  branch_code: string;
  branch_name: string;
  location_text: string;
  warehouse_type?: string;
  is_active?: boolean;
}
