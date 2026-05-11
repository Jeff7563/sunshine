export interface WarehouseItem {
  id: number;
  warehouse_id?: number;
  warehouse_code: string;
  warehouse_name: string;
  branch_id: number;
  branch_name?: string;
  location: string;
  is_active: boolean;
}

export interface WarehouseFormData {
  warehouse_code: string;
  warehouse_name: string;
  branch_id: number;
  location: string;
  is_active: boolean;
}

export type StockWarehouse = WarehouseItem;
