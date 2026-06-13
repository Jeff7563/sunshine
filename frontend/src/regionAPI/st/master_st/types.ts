export interface MasterStRecord {
  id: number;
  warehouse_id: number;
  product_id: number;
  quantity: number;
}

export interface MasterStUpsertPayload {
  warehouse_id: number;
  product_id: number;
  quantity: number;
}
