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
