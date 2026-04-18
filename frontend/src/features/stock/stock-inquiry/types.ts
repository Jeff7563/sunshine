export interface StockInquiryItem {
  id: number;
  item_code: string;
  vehicle_name: string;
  chassis_no: string;
  engine_no: string;
  color: string;
  warehouse_name: string;
  branch_name: string;
  cost_price: number;
  sell_price: number;
  status: 'in_stock' | 'sold' | 'reserved' | 'transferred';
}
