export interface StVehicleStockBalance {
    st_vehicle_stock_balance_id: number;
    warehouse_id: number;
    vehicle_id: number;
    chassis_number?: string | null;
    engine_number?: string | null;
    quantity: number;
    status: string;
    created_at?: string | null;
    updated_at?: string | null;
}
