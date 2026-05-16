export interface WarehouseItem {
  id: number;
  warehouse_id?: number;
  warehouse_code: string;
  warehouse_name: string;
  branch_id: number;
  branch_name?: string;
  warehouse_type: 'available_for_sale' | 'storage_only';
  remarks?: string;
  is_active: boolean;
}

export interface WarehouseFormData {
  warehouse_code: string;
  warehouse_name: string;
  branch_id: number;
  branch_name?: string;
  warehouse_type: 'available_for_sale' | 'storage_only';
  remarks?: string;
  is_active: boolean;
}

export type WarehouseType = 'available_for_sale' | 'storage_only';
