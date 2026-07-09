export interface SparePartRecord {
  spare_part_id: number;
  product_code: string;
  brand_id: number;
  model_id?: number;
  grade_id: number;
  unit_item_id: number;
  created_at?: string;
  updated_at?: string;
}

export type SparePart = SparePartRecord;

export interface SparePartUpsertUpsertPayload {
  product_code: string;
  brand_id: number;
  model_id?: number;
  grade_id: number;
  unit_item_id: number;
}

export type SparePartUpsertRequest = SparePartUpsertUpsertPayload;

export interface SparePartResponse {
  spare_part_id: number;
  product_code: string;
  brand_id: number;
  model_id?: number;
  grade_id: number;
  unit_item_id: number;
  created_at?: string;
  updated_at?: string;
}


export type PdMasterSparePart = SparePartRecord;
export type CreateSparePartRequest = SparePartUpsertUpsertPayload;
