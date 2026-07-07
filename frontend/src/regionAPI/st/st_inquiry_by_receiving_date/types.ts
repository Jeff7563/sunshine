export interface InquiryByReceivingDateSearchParams {
  fromDate?: string;
  toDate?: string;
  brandId?: number;
  modelId?: number;
  branchId?: number;
  warehouseId?: number;
  status?: string;
  totalCount?: number;
  includeTransferring?: boolean;
}

export interface InquiryByReceivingDateResultItem {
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
  recipientId?: string;
  receivingNo?: string;
  receivingDate?: string;
  saleDate?: string;
  saleType?: string;
  contractNo?: string;
  stockDays?: number;
  note?: string;
  reservationNo?: string;
  reservationDate?: string;
  warehouse?: string;
  branch?: string;
  isTransferring?: boolean;
}
