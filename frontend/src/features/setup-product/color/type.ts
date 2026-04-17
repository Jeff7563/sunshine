export interface ColorItem {
  id: number;
  colorName: string;
  note?: string;
  colorImage?: File;
  colorPreviewUrl?: string;
}

export interface ColorFormData {
  colorName: string;
  note: string;
  colorImage?: File;
  colorPreviewUrl?: string;
}
