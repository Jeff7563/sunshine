export interface VehicleStockBalanceRecord {
  st_vehicle_stock_balance_id: number;
  warehouse_id: number;
  vehicle_id: number;
  chassis_number?: string;
  engine_number?: string;
  quantity: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export type VehicleStockBalance = VehicleStockBalanceRecord;

