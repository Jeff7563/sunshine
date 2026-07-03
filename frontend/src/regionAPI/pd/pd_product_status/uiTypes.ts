export interface StatusItem {
  id: number;
  status_id: number;
  status_name: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface StatusFormData {
  status_name: string;
  is_active: boolean;
}
