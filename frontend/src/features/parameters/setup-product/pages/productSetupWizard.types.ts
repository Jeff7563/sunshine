export type ProductType = "motorcycle" | "electric_vehicle";

export interface ProductFormData {
  product_type: ProductType;
  type_id: number;
  type_name: string;
  brand_id: number;
  brand_name: string;
  model_id: number;
  model_name: string;
  submodel_id: number;
  submodel_name: string;
  style_id: number;
  style_name: string;
  segment_id: number;
  segment_name: string;
  color_ids: number[];
  size_id: number;
  size_name: string;
  cost_price: string;
  selling_price: string;
  selling_price_vat: string;
}

export interface ProductSetupItem extends ProductFormData {
  id: number;
  color_names: string;
}

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  motorcycle: "รถจักรยานยนต์",
  electric_vehicle: "รถไฟฟ้า",
};
