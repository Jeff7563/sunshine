export interface PriceItem {
  id: number;
  productStatus: 'new' | 'old';
  brand: string;
  model: string;
  style: string;
  details?: string;
  color: string;
  size: string;
  costPrice: number;
  retailPrice: number;
  promotion?: string;
  note?: string;
  carImage?: File;
  carPreviewUrl?: string;
}

export interface PriceFormData {
  productStatus: 'new' | 'old';
  brand: string;
  model: string;
  style: string;
  details: string;
  color: string;
  size: string;
  costPrice: number;
  retailPrice: number;
  promotion: string;
  note: string;
  carImage?: File;
  carPreviewUrl?: string;
}
