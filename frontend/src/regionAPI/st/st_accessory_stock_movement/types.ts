// ตรงกับ AccessoryStockMovement ฝั่ง backend
export interface AccessoryStockMovementRecord {
  st_accessory_stock_movement_id: number;
  source_warehouse_id?: number | null;
  destination_warehouse_id?: number | null;
  accessory_id: number;
  quantity: number;
  movement_type: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export type AccessoryStockMovement = AccessoryStockMovementRecord;

/** รับอุปกรณ์เสริมเข้าคลัง — ส่งได้หลายรายการในครั้งเดียว */
export interface AccessoryReceiveRequest {
  warehouse_id: number;
  items: AccessoryReceiveItem[];
}

export interface AccessoryReceiveItem {
  accessory_id: number;
  quantity: number;
}

/** ย้ายอุปกรณ์เสริมระหว่างคลัง — ของไม่พอ backend จะปฏิเสธ */
export interface AccessoryTransferRequest {
  source_warehouse_id: number;
  destination_warehouse_id: number;
  accessory_id: number;
  quantity: number;
}
