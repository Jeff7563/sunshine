export interface PriceItem {
  id?: number;
  price_config_id: number;
  cond_name: string;
  brand_id: number;
  model_id: number;
  design_id: number;
  color_id: number;
  size_id: number;
  cost_exclude_vat: number;
  sale_include_vat: number;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface PriceFormData {
  cond_name: string;
  brand_id: number;
  model_id: number;
  design_id: number;
  color_id: number;
  size_id: number;
  cost_exclude_vat: number;
  sale_include_vat: number;
  remark: string;
  is_active: boolean;
}

export interface PriceApiResponse {
  price_config_id: number;
  cond_id: number;
  brand_id: number;
  model_id: number;
  sub_model_id: number;
  design_id: number;
  color_id: number;
  size_id: number;
  cost_exclude_vat: number;
  sale_include_vat: number;
  remark?: string;
  condition?: { cond_name?: string };
  brand?: { brand_name?: string };
  model?: { model_name?: string };
  design?: { pattern_name?: string; design_name?: string };
  color?: { color_name?: string };
  size?: { size_name?: string; engine_size_name?: string; cc?: string | number };
}

export interface PriceApiPayload {
  cond_name: string;
  brand_id: number;
  model_id: number;
  design_id: number;
  color_id: number;
  size_id: number;
  cost_exclude_vat: number;
  sale_include_vat: number;
  remark: string;
}

export interface PriceApiCreateIds {
  brandId: number;
  modelId: number;
  designId: number;
  colorId: number;
  sizeId: number;
}
