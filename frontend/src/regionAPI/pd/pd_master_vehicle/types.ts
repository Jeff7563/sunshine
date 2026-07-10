export interface VehicleRecord {
  vehicle_id: number;
  product_code: string;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  pd_product_submodel_id?: number;
  pd_product_color_id: number;
  pd_product_status_id?: number;
  price_id?: number;
  created_at?: string;
  updated_at?: string;
}

export type Vehicle = VehicleRecord;

export interface VehicleUpsertUpsertPayload {
  product_code: string;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  pd_product_submodel_id?: number;
  pd_product_color_id: number;
  pd_product_status_id?: number;
  price_id?: number;
}

export type VehicleUpsertRequest = VehicleUpsertUpsertPayload;

export interface VehicleResponse {
  vehicle_id: number;
  product_code: string;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  pd_product_submodel_id?: number;
  pd_product_color_id: number;
  pd_product_status_id?: number;
  price_id?: number;
  created_at?: string;
  updated_at?: string;
}


export type PdMasterVehicle = VehicleRecord;
export type CreateVehicleRequest = VehicleUpsertUpsertPayload;
