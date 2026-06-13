// RegionAPI: Type definitions
// File: pd\pd_product_price\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdProductPriceRecord {
  price_id: number;
  product_id: number;
  price: number;
  new_price: number;
}

export interface PdProductPriceUpsertPayload {
  product_id: number;
  price: number;
  new_price: number;
}
