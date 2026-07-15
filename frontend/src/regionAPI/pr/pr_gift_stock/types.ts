export interface GiftStockItem {
  freebie_id: number;
  freebie_code: string;
  freebie_name: string;
  quantity: number;
  payment_type: 'down' | 'installment';
  unit_id?: number | null;
  unit_name?: string | null;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface GiftStockFormData {
  freebie_code: string;
  freebie_name: string;
  quantity: number | '';
  payment_type: 'down' | 'installment';
  unit_id?: number | null;
  unit_name?: string | null;
  is_active: boolean;
}

export interface GiftStockApiResponse {
  pr_gift_stock_id: number;
  pr_gift_stock_code: string;
  pr_gift_stock_name: string;
  quantity: number;
  pd_product_unit_item_id?: number | null;
  payment_type: string;
  is_active: boolean;
}

export interface GiftStockApiPayload {
  pr_gift_stock_code: string;
  pr_gift_stock_name: string;
  quantity?: number;
  pd_product_unit_item_id?: number | null;
  payment_type?: 'down' | 'installment';
  is_active?: boolean;
}
