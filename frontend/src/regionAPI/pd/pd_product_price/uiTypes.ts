export interface StandardPriceChangeItem {
  id: number;
  brand_id: number;
  brand_name?: string;
  model_id: number;
  model_name?: string;
  design_id: number;
  design_name?: string;
  color_id: number;
  color_name?: string;
  old_price: number;
  new_price: number;
  change_date?: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface StandardPriceChangeFormData {
  brand_id: number | "";
  model_id: number | "";
  design_id: number | "";
  color_id: number | "";
  old_price: number | "";
  new_price: number | "";
  change_date: string;
  remark: string;
  is_active: boolean;
}

export interface LookupItem {
  id: number;
  name: string;
  [key: string]: string | number;
}

export interface LookupBrandItem {
  brand_id: number;
  brand_name: string;
}

export interface LookupModelItem {
  model_id: number;
  model_name: string;
}

export interface LookupDesignItem {
  design_id: number;
  design_name: string;
}

export interface LookupColorItem {
  color_id: number;
  color_name: string;
}
