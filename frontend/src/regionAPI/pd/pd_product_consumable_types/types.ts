export interface ConsumableItemRecord {
  pd_product_consumable_type_id: number;
  pd_product_consumable_type_name: string;
  pd_product_consumable_type_code: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ConsumableItem = ConsumableItemRecord;

export interface ConsumableUpsertPayload {
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
}

export type ConsumableRequest = ConsumableUpsertPayload;

export interface ConsumableResponse {
  pd_product_consumable_type_id: number;
  pd_product_consumable_type_name: string;
  pd_product_consumable_type_code?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}


export type PdProductConsumableTypesRecord = ConsumableItemRecord;
export type PdProductConsumableTypesUpsertPayload = ConsumableUpsertPayload;

export interface OfficeSupplyTypeItem {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}

export interface OfficeSupplyTypeFormData {
  code: string;
  name: string;
  remark: string;
  is_active: boolean;
}
