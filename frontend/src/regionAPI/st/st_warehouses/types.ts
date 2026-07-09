export interface WarehouseRecord {
  id?: number;
  st_warehouses_id: number;
  warehouse_code: string;
  warehouse_name: string;
  main_warehouse_id: number;
  og_branch_id?: number;
  branch_code: string;
  branch_name: string;
  location_text: string;
  warehouse_type: string;
  is_active: boolean;
  company_os_id?: number;
  created_by?: string;
  updated_by?: string;
}

export type Warehouse = WarehouseRecord;

export interface WarehouseUpsertPayload {
  warehouse_code: string;
  warehouse_name: string;
  main_warehouse_id: number;
  og_branch_id?: number;
  branch_code: string;
  branch_name: string;
  location_text: string;
  warehouse_type?: string;
  is_active?: boolean;
}

export type WarehouseRequest = WarehouseUpsertPayload;

export interface WarehouseResponse {
  id: number;
  warehouse_code: string;
  warehouse_name: string;
  main_warehouse_id: number;
  og_branch_id?: number;
  branch_code: string;
  branch_name: string;
  location_text: string;
  warehouse_type: string;
  is_active: boolean;
  company_os_id?: number;
  created_by?: string;
  updated_by?: string;
}


