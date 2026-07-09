export interface VehicleStockMovementRecord {
  st_vehicle_stock_movement_id: number;
  source_warehouse_id?: number;
  destination_warehouse_id?: number;
  vehicle_id: number;
  chassis_number?: string;
  engine_number?: string;
  quantity: number;
  movement_type: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export type VehicleStockMovement = VehicleStockMovementRecord;

export interface ReceiveVehicleItemRecord {
  brand_id: number;
  model_id: number;
  submodel_id?: number;
  color_id: number;
  chassis_number?: string;
  engine_number?: string;
}

export type StVehicleMovementReceiveItem = ReceiveVehicleItemRecord;

export interface ReceiveVehiclesUpsertPayload {
  warehouse_id: number;
  items: StVehicleMovementReceiveItem[];
}

export type ReceiveVehiclesRequest = ReceiveVehiclesUpsertPayload;

export interface TransferVehicleUpsertPayload {
  source_warehouse_id: number;
  destination_warehouse_id: number;
  chassis_number: string;
}

export type TransferVehicleRequest = TransferVehicleUpsertPayload;

export interface VehicleStockMovementResponse {
  st_vehicle_stock_movement_id: number;
  source_warehouse_id?: number;
  destination_warehouse_id?: number;
  vehicle_id: number;
  chassis_number?: string;
  engine_number?: string;
  quantity: number;
  movement_type: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

