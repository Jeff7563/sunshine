export interface StStockBalanceRecord {
  id: number;
  warehouse_id: number;
  product_id: number;
  quantity: number;
}

export interface StStockBalanceUpsertPayload {
  warehouse_id: number;
  product_id: number;
  quantity: number;
}
