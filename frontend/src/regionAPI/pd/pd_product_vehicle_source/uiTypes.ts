export interface VehicleSourceItem {
  source_id: number;
  source_code: string;
  source_name: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface VehicleSourceFormData {
  source_code: string;
  source_name: string;
  is_active: boolean;
}
