export interface UnitItem {
  unit_id: number;
  unit_name: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface UnitFormData {
  unit_code: string;
  unit_name: string;
  is_active: boolean;
}

export interface UnitApiResponse {
  unit_id: number;
  unit_name: string;
  is_active: boolean;
}

export interface UnitApiPayload {
  unit_name: string;
  is_active: boolean;
}
