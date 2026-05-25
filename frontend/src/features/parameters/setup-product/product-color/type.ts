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
