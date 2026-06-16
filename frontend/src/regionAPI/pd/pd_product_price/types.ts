// RegionAPI: Type definitions
// File: pd\pd_product_price\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdProductPriceRecord {
  price_id: number;
  product_type_id: number | null;
  condition_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  color_id: number | null;
  size_id: number | null;
  grade_id: number | null;
  cost_price_ex_vat: number;
  retail_price_inc_vat: number;
  remark: string;
  is_active: boolean | null;
}

export interface PdProductPriceUpsertPayload {
  product_type_id: number | null;
  condition_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  color_id: number | null;
  size_id: number | null;
  grade_id: number | null;
  cost_price_ex_vat: number;
  retail_price_inc_vat: number;
  remark: string;
  is_active: boolean;
}
