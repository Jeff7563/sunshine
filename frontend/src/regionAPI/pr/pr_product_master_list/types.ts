export interface ProductMasterItem {
  id: number;
  product_id: number;
  product_name_th: string;
  product_name_en?: string;
  category_id: number;
  category_name?: string;
  product_group?: string;
  brand_id: number;
  brand_name?: string;
  unit_th: string;
  unit_en?: string;
  compatible_models?: string;
  substitute_id?: string;
  standard_cost?: number;
  price_level_1?: number;
  price_level_2?: number;
  price_level_3?: number;
  min_stock?: number;
  max_stock?: number;
  is_consumable: number;
  is_net_price: number;
  is_discontinued: number;
  is_active: boolean;
}

export interface ProductMasterFormData {
  category_id: number;
  product_id: number;
  product_name_th: string;
  product_name_en: string;
  product_group: string;
  brand_id: number;
  unit_th: string;
  compatible_models: string;
  substitute_id: string;
  standard_cost: number | '';
  price_level_1: number | '';
  price_level_2: number | '';
  price_level_3: number | '';
  min_stock: number | '';
  max_stock: number | '';
  is_consumable: number;
  is_net_price: number;
  is_discontinued: number;
  is_active: boolean;
}
