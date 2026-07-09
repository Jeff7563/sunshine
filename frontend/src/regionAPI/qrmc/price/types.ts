export interface MotorcyclePriceRecord {
  price_id: number;
  brand_motorcycle?: string;
  name_model_motorcycle?: string;
  model_motorcycle?: string;
  year_motorcycle?: number;
  grade_motorcycle?: string;
  financed_amount_motorcycle?: number;
  downpayment_motorcycle?: number;
  price?: number;
}

export type MotorcyclePrice = MotorcyclePriceRecord;

export interface PriceUpdateRecord {
  brand_motorcycle?: string;
  name_model_motorcycle?: string;
  model_motorcycle?: string;
  year_motorcycle?: number;
  grade_motorcycle?: string;
  financed_amount_motorcycle?: number;
  downpayment_motorcycle?: number;
  price?: number;
}

export type PriceUpdate = PriceUpdateRecord;

export interface NewPriceRecord {
  brand_motorcycle?: string;
  name_model_motorcycle?: string;
  model_motorcycle?: string;
  year_motorcycle?: number;
  grade_motorcycle?: string;
  price?: number;
  financed_amount_motorcycle?: number;
  downpayment_motorcycle?: number;
}

export type NewPrice = NewPriceRecord;

export interface MotorcyclePriceResponse {
  price_id: number;
  brand_motorcycle?: string;
  name_model_motorcycle?: string;
  model_motorcycle?: string;
  year_motorcycle?: number;
  grade_motorcycle?: string;
  financed_amount_motorcycle?: number;
  downpayment_motorcycle?: number;
  price?: number;
}

