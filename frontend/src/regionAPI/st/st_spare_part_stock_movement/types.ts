// ตรงกับ SparePartStockMovement ฝั่ง backend
export interface SparePartStockMovementRecord {
  st_spare_part_stock_movement_id: number;
  source_warehouse_id?: number | null;
  destination_warehouse_id?: number | null;
  spare_part_id: number;
  quantity: number;
  movement_type: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export type SparePartStockMovement = SparePartStockMovementRecord;

/** รับอะไหล่เข้าคลัง — ส่งได้หลายรายการในครั้งเดียว */
export interface SparePartReceiveRequest {
  warehouse_id: number;
  items: SparePartReceiveItem[];
}

export interface SparePartReceiveItem {
  spare_part_id: number;
  quantity: number;
}

/** ย้ายอะไหล่ระหว่างคลัง — ของไม่พอ backend จะปฏิเสธ */
export interface SparePartTransferRequest {
  source_warehouse_id: number;
  destination_warehouse_id: number;
  spare_part_id: number;
  quantity: number;
}
