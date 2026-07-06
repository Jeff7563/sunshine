export interface BacklogRecord {
  id: number;
  docNo: string;
  date: string;
  customer: string;
  chassis: string;
  itemsCount: number;
  status: string;
}

export interface InquiryRecord {
  id: number;
  docNo: string;
  date: string;
  customer: string;
  chassis: string;
  total: number;
}

export interface BacklogItem {
  id: number;
  code: string;
  name: string;
  isGift: string; // 'Y' | 'N'
  qty: number;
  price: number;
}

export interface BacklogFormData {
  docNo: string;
  date: string;
  chassis: string;
  contractNo: string;
  customer?: string;
  giftDetails?: string;
  reason?: string;
  status?: string;
  approver?: string;
  branch: string;
  recorder: string;
  remarks: string;
}

export interface ChassisLookupItem {
  tankNo: string;
  model: string;
}
