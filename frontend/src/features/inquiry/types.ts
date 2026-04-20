export interface MotorcycleBrand {
  brand_id?: number;
  id?: number;
  brand_name?: string;
  brandCode?: string;
}

export interface MotorcycleModel {
  model_id?: number;
  id?: number;
  model_name?: string;
  modelName?: string;
  brand_name?: string;
  brand?: string;
  note?: string;
}

export interface MotorcycleStyle {
  id: number;
  brand: string;
  model: string;
  styleName: string;
  details: string;
  note?: string;
  limit?: number;
}

export interface MotorcycleColor {
  coler_id?: number;
  id?: number;
  coler_name?: string;
}

export interface Branch {
  id: number;
  branch_code: string;
  branch_name: string;
  branchCode?: string;
  address: string;
  is_active: boolean;
}

export interface Warehouse {
  id: number;
  warehouse_code: string;
  warehouse_name: string;
  warehouseCode?: string;
  branch_id: number;
  branch_name?: string;
  location: string;
  is_active: boolean;
}

export interface InquirySearchParams {
  brandId?: number;
  modelId?: number;
  styleId?: number;
  colorId?: number;
  ccMin?: number;
  branchId?: number;
  warehouseId?: number;
  status?: string;
  totalCount?: number;
  includeTransferring?: boolean;
}

export interface InquiryResultItem {
  model: string;
  style: string;
  brand: string;
  color: string;
  cc: number;
  status: string;
  chassisNo: string;
  engineNo: string;
  keyNo: string;
  transferNotifyNo?: string;
  transferNotifyDate?: string;
  countLocation?: string;
  receivingLocation?: string;
  recipientId?: string;
  receivingNo?: string;
  receivingDate?: string;
  saleDate?: string;
  saleType?: string;
  contractNo?: string;
  stockDays?: number;
  note?: string;
  reservationNo?: string;
  warehouse?: string;
  isTransferring?: boolean;
}

export interface StyleItem {
  id: number;
  brand: string;
  model: string;
  styleName: string;
  details: string;
  note?: string;
  limit?: number;
  logoImage?: File;
  logoPreviewUrl?: string;
}
