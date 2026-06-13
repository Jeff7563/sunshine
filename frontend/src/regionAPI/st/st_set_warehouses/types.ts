export interface StSetWarehouseRecord {
  id: number;
  warehouse_code: string;
  warehouse_name: string;
  warehouse_type: string;
  main_warehouse_id: number;
  branch_code: string;
  location_text: string;
  is_active: boolean;
}

export interface StSetWarehouseUpsertPayload {
  warehouse_code: string;
  warehouse_name: string;
  warehouse_type: string;
  main_warehouse_id: number;
  branch_code: string;
  location_text: string;
  is_active?: boolean;
}
