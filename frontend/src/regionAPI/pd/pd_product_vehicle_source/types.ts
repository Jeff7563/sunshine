export interface PdVehicleSourceItemRecord {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type PdVehicleSourceItem = PdVehicleSourceItemRecord;

export interface UpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}

export type UpsertRequest = UpsertPayload;

export interface PdVehicleSourceResponse {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}



export type PdVehicleSourceUpsertPayload = UpsertPayload;
