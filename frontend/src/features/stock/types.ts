// Stock Feature Types
export interface Branch {
  branch_id: number;
  branch_code: string;
  branch_name: string;
  address: string;
  is_active: boolean;
}

export interface Warehouse {
  warehouse_id: number;
  branch_id: number;
  branch?: Branch;
  warehouse_code: string;
  warehouse_name: string;
  location: string;
  is_active: boolean;
}

export interface StockItem {
  stock_id: number;
  warehouse_id: number;
  warehouse?: Warehouse;
  item_code: string;
  item_name: string;
  quantity: number;
  unit: string;
  cost_price: number;
  sell_price: number;
  description: string;
  is_active: boolean;
}

export interface BranchFormData {
  branch_code: string;
  branch_name: string;
  address?: string;
  is_active?: boolean;
}

export interface WarehouseFormData {
  branch_id: number;
  warehouse_code: string;
  warehouse_name: string;
  location?: string;
  is_active?: boolean;
}

export interface StockItemFormData {
  warehouse_id: number;
  item_code: string;
  item_name: string;
  quantity: number;
  unit: string;
  cost_price: number;
  sell_price: number;
  description?: string;
  is_active?: boolean;
}
