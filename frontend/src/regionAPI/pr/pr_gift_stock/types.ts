export interface GiftStockItem {
  freebie_id: number;
  freebie_code: string;
  freebie_name: string;
  quantity: number;
  payment_type: 'down' | 'installment';
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface GiftStockFormData {
  freebie_code: string;
  freebie_name: string;
  quantity: number | '';
  payment_type: 'down' | 'installment';
  is_active: boolean;
}
