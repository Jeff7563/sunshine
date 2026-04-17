export interface BrandItem {
  id: number;
  brandCode: string;
  brandName: string;
  note?: string;
  logoImage?: File;
  logoPreviewUrl?: string;
}

export interface BrandFormData {
  brandCode: string;
  brandName: string;
  note: string;
  logoImage?: File;
  logoPreviewUrl?: string;
}
