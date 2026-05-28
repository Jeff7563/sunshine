export interface StyleItem {
  id: number;
  brand: string;
  model: string;
  styleName: string;
  stylePreviewUrl?: string;
  backgroundPreviewUrl?: string;
  details?: string;
  note?: string;
  isActive?: boolean;
}

export interface StyleFormData {
  brand: string;
  model: string;
  styleName: string;
  details: string;
  note: string;
  isActive: boolean;
}
