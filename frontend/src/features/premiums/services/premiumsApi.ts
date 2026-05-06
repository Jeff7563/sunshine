export interface PremiumReportsOverview {
    summary: {
        movement_count: number;
        pending_out_of_stock_count: number;
    };
    pending_out_of_stock: Array<{
        stock_id: number;
        item_code: string;
        customer_name: string;
        branch_name: string;
        warehouse_name: string;
        stock_gap: number;
        status: string;
        current_stock: number;
        contract_no: string;
    }>;
    movement_history: Array<{
        sale_id: number;
        stock_id: number;
        item_code: string;
        item_name: string;
        sell_amount: number;
        branch_name: string;
        warehouse_name: string;
        customer_name: string;
        contract_no: string;
        sell_date_time: string;
    }>;
    non_moving: Array<{
        stock_id: number;
        item_code: string;
        item_name: string;
        quantity: number;
        days_without_motion: number;
        status: string;
        branch_name: string;
        warehouse_name: string;
    }>;
}
