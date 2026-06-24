export interface PriceItem {
  id: number;
  price_config_id: number;
  brand_id: number;
  model_id: number;
  design_id: number;
  color_id: number;
  size_id: number;
  cost_exclude_vat: number;
  sale_include_vat: number;
  remark?: string;
  is_active: boolean;
  product_type_id: number;
  condition_id: number | null;
}

export interface PriceFormData {
  brand_id: number | "";
  model_id: number | "";
  design_id: number | "";
  color_id: number[];
  size_id: number | "";
  cost_exclude_vat: number | "";
  sale_include_vat: number | "";
  remark: string;
  is_active: boolean;
  product_type_id: number | "";
  condition_id: number | "";
}

export interface ImportPreviewRow {
  id: number;
  excelRow: number;
  sheetName: string;
  raw: Record<string, string>;
  data: Omit<PriceFormData, "color_id"> & { color_id: number[] };
  errors: string[];
  isDuplicateInSystem: boolean;
  isDuplicateInFile: boolean;
}

export interface ImportPreviewSheet {
  sheetName: string;
  headers: string[];
  rows: ImportPreviewRow[];
}


