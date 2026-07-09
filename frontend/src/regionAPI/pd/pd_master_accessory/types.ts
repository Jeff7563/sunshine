export interface AccessoryRecord {
  accessory_id: number;
  product_code: string;
  brand_id: number;
  design_style_id?: number;
  size_id?: number;
  color_id?: number;
  unit_item_id: number;
  created_at?: string;
  updated_at?: string;
}

export type Accessory = AccessoryRecord;

export interface AccessoryUpsertUpsertPayload {
  product_code: string;
  brand_id: number;
  design_style_id?: number;
  size_id?: number;
  color_id?: number;
  unit_item_id: number;
}

export type AccessoryUpsertRequest = AccessoryUpsertUpsertPayload;

export interface AccessoryResponse {
  accessory_id: number;
  product_code: string;
  brand_id: number;
  design_style_id?: number;
  size_id?: number;
  color_id?: number;
  unit_item_id: number;
  created_at?: string;
  updated_at?: string;
}


export type PdMasterAccessory = AccessoryRecord;
export type CreateAccessoryRequest = AccessoryUpsertUpsertPayload;
