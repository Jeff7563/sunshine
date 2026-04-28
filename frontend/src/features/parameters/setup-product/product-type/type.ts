export interface ProductTypeItem {
  id: number;
  code: string;
  name: string;
  note?: string;
  isActive?: boolean;
}

export interface ProductTypeFormData {
  code: string;
  name: string;
  note: string;
  isActive: boolean;
}
