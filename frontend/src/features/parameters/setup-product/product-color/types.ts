export interface ColorItem {
  id: number;
  colorName: string;
  colorPreviewUrl?: string;
  note?: string;
  isActive?: boolean;
}

export interface ColorFormData {
  colorName: string;
  note: string;
  isActive: boolean;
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
