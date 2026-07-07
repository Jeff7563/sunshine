export interface StockOnDateSearchParams {
  asOfDate?: string;
  brandId?: number;
  modelId?: number;
  styleId?: number;
  colorId?: number;
  branchId?: number;
  warehouseId?: number;
  status?: string;
  remainingStockTotal?: number;
  preOrderStockTotal?: number;
  includeTransferring?: boolean;
  includeReserved?: boolean;
}

export interface StockOnDateResultItem {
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
  note?: string;
  reservationNo?: string;
  reservationDate?: string;
  warehouse?: string;
  branch?: string;
  isTransferring?: boolean;
}
