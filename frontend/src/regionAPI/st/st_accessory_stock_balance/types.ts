export interface StAccessoryStockBalance {
    st_accessory_stock_balance_id: number;
    warehouse_id: number;
    accessory_id: number;
    quantity: number;
    status: string;
    created_at?: string | null;
    updated_at?: string | null;
}
