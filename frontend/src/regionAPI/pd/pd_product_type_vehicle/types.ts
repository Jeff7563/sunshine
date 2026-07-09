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

export interface PdProductTypeVehicleUpsertPayload {
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
}

export interface PdProductTypeVehicleResponse {
  id: number;
  name: string;
  code?: string;
  remark?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}



export interface ProductGroupItem {
  id: number;
  group_id: number;
  group_code: string;
  group_name: string;
  group_remark?: string;
  isActive?: boolean;
  is_active: boolean;
}

export interface ProductGroupFormData {
  group_code: string;
  group_name: string;
  group_remark: string;
  is_active: boolean;
}
