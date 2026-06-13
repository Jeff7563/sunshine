export interface StSparePartStockMovement {
    st_spare_part_stock_movement_id: number;
    source_warehouse_id?: number | null;
    destination_warehouse_id?: number | null;
    spare_part_id: number;
    quantity: number;
    movement_type: string;  // 'RECEIVE' | 'TRANSFER' | 'ADJUST'
    status: string;
    created_at?: string | null;
    updated_at?: string | null;
}
