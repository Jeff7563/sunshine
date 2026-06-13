export interface StStockMovementRecord {
  id: number;
  warehouse_id: number;
  product_id: number;
  quantity: number;
  movement_type: string;
}

export interface StStockMovementUpsertPayload {
  warehouse_id: number;
  product_id: number;
  quantity: number;
  movement_type: string;
}
