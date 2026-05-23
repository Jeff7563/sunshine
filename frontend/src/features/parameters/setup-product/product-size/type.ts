export interface SizeItem {
  id: number;
  size: string;
  note?: string;
  isActive?: boolean;
}

export interface SizeFormData {
  size: string;
  note: string;
  isActive: boolean;
}
