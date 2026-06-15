export interface StVehicleStockMovement {
    st_vehicle_stock_movement_id: number;
    source_warehouse_id?: number | null;
    destination_warehouse_id?: number | null;
    vehicle_id: number;
    chassis_number?: string | null;
    engine_number?: string | null;
    quantity: number;
    movement_type: string;  // 'RECEIVE' | 'TRANSFER'
    status: string;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface ReceiveVehicleItem {
    vehicle_id: number;
    chassis_number?: string | null;
    engine_number?: string | null;
}

export interface ReceiveVehiclesRequest {
    warehouse_id: number;
    items: ReceiveVehicleItem[];
}

export interface TransferVehicleRequest {
    source_warehouse_id: number;
    destination_warehouse_id: number;
    chassis_number: string;
}
