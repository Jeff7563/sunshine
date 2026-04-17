export interface StyleItem {
  id: number;
  brand: string;
  model: string;
  styleName: string;
  details?: string;
  note?: string;
  styleImage?: File;
  stylePreviewUrl?: string;
  backgroundImage?: File;
  backgroundPreviewUrl?: string;
}

export interface StyleFormData {
  brand: string;
  model: string;
  styleName: string;
  details: string;
  note: string;
  styleImage?: File;
  stylePreviewUrl?: string;
  backgroundImage?: File;
  backgroundPreviewUrl?: string;
}
