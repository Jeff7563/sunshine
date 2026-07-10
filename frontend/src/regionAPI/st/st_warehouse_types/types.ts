export interface WarehouseTypeRecord {
  id?: number;
  st_warehouses_id?: any; // auto-injected
  st_warehouse_types_id?: number;
  type_code: string;
  type_name: string;
  is_active: boolean;
  company_os_id?: number;
  created_by?: string;
  updated_by?: string;
}

export type WarehouseType = WarehouseTypeRecord;

export interface WarehouseTypeUpsertPayload {
  type_code: string;
  type_name: string;
  is_active?: boolean;
}

export type WarehouseTypeRequest = WarehouseTypeUpsertPayload;

export interface WarehouseTypeResponse {
  id: number;
  type_code: string;
  type_name: string;
  is_active: boolean;
  company_os_id?: number;
  created_by?: string;
  updated_by?: string;
}


