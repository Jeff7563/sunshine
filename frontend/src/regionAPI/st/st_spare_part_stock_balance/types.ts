export interface StSparePartStockBalance {
    st_spare_part_stock_balance_id: number;
    warehouse_id: number;
    spare_part_id: number;
    quantity: number;
    status: string;
    created_at?: string | null;
    updated_at?: string | null;
}
