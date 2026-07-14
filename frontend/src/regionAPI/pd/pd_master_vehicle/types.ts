export type VehicleApprovalStatus = 'draft' | 'pending' | 'approved';

export interface VehicleRecord {
  vehicle_id: number;
  product_code: string;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  pd_product_submodel_id?: number;
  pd_product_color_id: number;
  pd_product_status_id?: number;
  price_id?: number;
  pd_product_type_id?: number;
  pd_product_design_style_id?: number;
  pd_product_segment_id?: number;
  pd_product_size_id?: number;
  cost_price?: number;
  selling_price?: number;
  selling_price_vat?: number;
  approval_status: VehicleApprovalStatus;
  created_at?: string;
  updated_at?: string;
}

export type Vehicle = VehicleRecord;

export interface VehicleUpsertPayload {
  product_code: string;
  pd_product_brand_id: number;
  pd_product_model_id: number;
  pd_product_submodel_id?: number;
  pd_product_color_id: number;
  pd_product_status_id?: number;
  price_id?: number;
  pd_product_type_id?: number;
  pd_product_design_style_id?: number;
  pd_product_segment_id?: number;
  pd_product_size_id?: number;
  cost_price?: number;
  selling_price?: number;
  selling_price_vat?: number;
  approval_status?: VehicleApprovalStatus;
}

export type VehicleUpsertRequest = VehicleUpsertPayload;
export type VehicleResponse = VehicleRecord;

export type PdMasterVehicle = VehicleRecord;
export type CreateVehicleRequest = VehicleUpsertPayload;
