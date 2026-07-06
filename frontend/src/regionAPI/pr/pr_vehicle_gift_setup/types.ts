export interface VehicleGiftFormData {
  brand_id: number;
  brand_name: string;
  model_id: number;
  model_name: string;
  freebie_ids: number[];
}

export interface VehicleGiftSetupItem extends VehicleGiftFormData {
  id: number;
  freebie_names: string;
}
