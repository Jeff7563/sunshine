export interface StWarehouseRecord {
  id: number;
  warehouse_code: string;
  warehouse_name: string;
  warehouse_type: string;
  main_warehouse_id: number;
  branch_code: string;
  location_text: string;
  is_active: boolean;
}

export interface StWarehouseUpsertPayload {
  warehouse_code: string;
  warehouse_name: string;
  warehouse_type: string;
  main_warehouse_id: number;
  branch_code: string;
  location_text: string;
  is_active?: boolean;
}
