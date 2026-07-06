// RegionAPI: Type definitions
// File: qrmc/price/types.ts

export interface MotorcyclePrice {
  price_id: number;
  brand_motorcycle: string | null;
  name_model_motorcycle: string | null;
  model_motorcycle: string | null;
  year_motorcycle: number | null;
  grade_motorcycle: string | null;
  financed_amount_motorcycle: number | null;
  downpayment_motorcycle: number | null;
  price: number | null;
}
