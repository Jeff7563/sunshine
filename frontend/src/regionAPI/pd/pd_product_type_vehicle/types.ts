export interface PdProductTypeVehicleItemRecord {
  id: number;
  name: string;
  code?: string;
  remark?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type PdProductTypeVehicleItem = PdProductTypeVehicleItemRecord;

export interface UpsertUpsertPayload {
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
}

export type UpsertRequest = UpsertUpsertPayload;

export interface PdProductTypeVehicleResponse {
  id: number;
  name: string;
  code?: string;
  remark?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}


