export type PromotionType = 'discount' | 'buy-gift';

export interface PromotionConfig {
  id: number | string;
  name: string;
  type: PromotionType;
  discountPercent: number;
  minPurchase: number;
  startDate: string;
  endDate: string;
  products: string[];
  branch: string;
  branches?: string[];
  branchCondition?: 'all' | 'include' | 'exclude';
  isAllBranches?: boolean;
  customerGroup: string;
  customerGroups?: string[];
  groupCondition?: 'all' | 'include' | 'exclude';
  isAllCustomerGroups?: boolean;
  vehicleBrands?: string[];
  motorcycleTypes?: string[];
  paymentTypes?: string[];
  salesCommissionPercent?: number;
}

export interface SaleRecord {
  id: number | string;
  promotionId: number | string;
  saleDocNo: string;
  saleAmount: number;
  giftQty: number;
  saleDate: string;
}

export interface SaleItem {
  id: string;
  code: string;
  name: string;
  category: string;
  qty: number;
  price: number;
  cost: number;
  total: number;
}

export interface InquiryProduct {
  code: string;
  name: string;
  category: string;
  stock: number;
  unitPrice: number;
}

export interface Product {
  code: string;
  name: string;
  price: number;
  category: string;
  cost: number;
  stock: number;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  bikeModel?: string;
  premiums?: string[];
  tel?: string;
  lastPurchase?: string;
}

export interface InquiryRecord {
  id: number | string;
  docNo: string;
  customer: string;
  date: string;
  amount: number;
}
