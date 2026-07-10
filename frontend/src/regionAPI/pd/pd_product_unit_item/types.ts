export interface ProductUnitItemRecord {
  pd_product_unit_item_id: number;
  pd_product_unit_item_code: string;
  pd_product_unit_item_name: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ProductUnitItem = ProductUnitItemRecord;

export interface ProductUnitItemUpsertPayload {
  pd_product_unit_item_code: string;
  pd_product_unit_item_name: string;
  is_active?: boolean;
}

export type ProductUnitItemRequest = ProductUnitItemUpsertPayload;

export interface ProductUnitItemResponse {
  pd_product_unit_item_id: number;
  pd_product_unit_item_code: string;
  pd_product_unit_item_name: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}


