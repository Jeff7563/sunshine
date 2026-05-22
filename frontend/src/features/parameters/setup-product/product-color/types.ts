export interface ColorItem {
  id: number;
  color_id: number;
  color_name: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface ColorFormData {
  id: number;
  color_name: string;
  remark: string;
  is_active: boolean;
}

export interface ColorApiResponse {
  color_id: number;
  color_name: string;
  remark?: string;
  is_active: boolean;
}

export interface ColorApiPayload {
  color_name: string;
  remark: string;
  is_active: boolean;
}
