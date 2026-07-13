// ตรงกับ SparePartStockBalance ฝั่ง backend
export interface SparePartStockBalanceRecord {
  st_spare_part_stock_balance_id: number;
  warehouse_id: number;
  spare_part_id: number;
  quantity: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export type SparePartStockBalance = SparePartStockBalanceRecord;
