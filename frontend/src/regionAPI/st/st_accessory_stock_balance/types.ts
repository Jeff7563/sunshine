// ตรงกับ AccessoryStockBalance ฝั่ง backend
export interface AccessoryStockBalanceRecord {
  st_accessory_stock_balance_id: number;
  warehouse_id: number;
  accessory_id: number;
  quantity: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export type AccessoryStockBalance = AccessoryStockBalanceRecord;
