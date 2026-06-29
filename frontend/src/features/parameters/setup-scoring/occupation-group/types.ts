export interface OccupationGroupItem {
  id: number;
  occupation_group_id: number;
  code: string;
  name: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface OccupationGroupFormData {
  code: string;
  name: string;
  is_active: boolean;
}

export interface OccupationGroupApiResponse {
  occupation_group_id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export interface OccupationGroupApiPayload {
  code: string;
  name: string;
  is_active?: boolean;
}
