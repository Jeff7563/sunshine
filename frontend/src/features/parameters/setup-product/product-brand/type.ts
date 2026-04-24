export interface BrandItem {
  id: number;
  brandCode: string;
  brandName: string;
  note?: string;
  isActive?: boolean;
}

export interface BrandFormData {
  brandCode: string;
  brandName: string;
  note: string;
  isActive: boolean;
}
