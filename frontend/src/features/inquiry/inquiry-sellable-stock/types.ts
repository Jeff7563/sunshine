export interface SellableStockSearchParams {
  date?: Date;
  brandId?: number;
  modelId?: number;
  styleId?: number;
  colorId?: number;
  ccMin?: number;
  ccMax?: number;
  branchId?: number;
  warehouseId?: number;
  status?: string;
  includeTransferring?: boolean;
}

export interface SellableStockResult {
  brand: string;
  model: string;
  style: string;
  color: string;
  cc: string;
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
  reservationNo?: string;
  reservationDate?: string;
  warehouse?: string;
  isTransferring?: boolean;
}

export type MockSellableStockResult = {
  id: number;
  brand: string;
  model: string;
  style: string;
  color: string;
  cc: number;
  chassisNo: string;
  engineNo: string;
  keyNo: string;
  branch: string;
  warehouse: string;
  stockStatus: string;
  stockDays: number;
  receivingDate: string;
  price: number;
  note: string;
};