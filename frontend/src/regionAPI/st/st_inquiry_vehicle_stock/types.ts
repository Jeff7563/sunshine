import type { InquiryResultItem } from '@/regionAPI/st/st_inquiry_ui/types';

export type { InquiryResultItem };

// -------------------------------------------------------------------------
// Search type
// -------------------------------------------------------------------------

export type VehicleStockSearchType = 'chassis' | 'license' | 'ref' | 'key';

// -------------------------------------------------------------------------
// Extended result item — adds `license` field missing from base type
// -------------------------------------------------------------------------

export interface VehicleInquiryResultItem extends InquiryResultItem {
  license?: string;
}

// -------------------------------------------------------------------------
// Display / form data
// -------------------------------------------------------------------------

export interface VehicleStockData {
  chassis: string;
  license: string;
  refNo: string;
  customer: string;
  brand: string;
  model: string;
  color: string;
  year: string;
  status: string;
  price: string;
  tax: string;
  totalCost: string;
  // Optional supplementary fields
  customerCode?: string;
  contractNo?: string;
  saleType?: string;
  engineNo?: string;
  keyNo?: string;
  reservationNo?: string;
  warehouse?: string;
  purchaseDate?: string;
  receivingDate?: string;
  documentNo?: string;
  supplierName?: string;
  invoiceNo?: string;
  deliveryNo?: string;
}

export interface VehicleStockDetail extends VehicleStockData {
  transferNotifyNo?: string;
  transferNotifyDate?: string;
  stockDays?: number;
}
