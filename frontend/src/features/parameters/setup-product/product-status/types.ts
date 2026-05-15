export interface StatusItem {
  id: number;
  status_id: number;
  status_name: string;
  warehouse_id: number;
  isActive?: boolean;
  is_active?: boolean;
}

export interface StatusFormData {
  status_name: string;
  warehouse_id: string | number;
  is_active: boolean;
}

export interface StatusApiResponse {
  status_id: number;
  status_name: string;
  warehouse_id: number;
  is_active: boolean;
}

export interface StatusApiPayload {
  status_name: string;
  warehouse_id: number;
  is_active: boolean;
}
