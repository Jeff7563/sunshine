// RegionAPI: Type definitions
// File: pr\pr_promotion\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export type PromotionType = 'discount' | 'buy-gift';

export interface PrPromotionRecord {
  id: number;
  name: string;
  type: PromotionType;
  discount_percent: number;
  min_purchase: number;
  start_date: string;
  end_date: string;
  products: string[];
  branch: string;
  branches?: string[];
  branch_condition?: 'all' | 'include' | 'exclude';
  is_all_branches?: boolean;
  customer_group: string;
  customer_groups?: string[];
  group_condition?: 'all' | 'include' | 'exclude';
  is_all_customer_groups?: boolean;
  vehicle_brands?: string[];
  motorcycle_types?: string[];
  payment_types?: string[];
  sales_commission_percent?: number;
  is_active: boolean;
}

export interface PrPromotionUpsertPayload {
  name: string;
  type: PromotionType;
  discount_percent: number;
  min_purchase: number;
  start_date: string;
  end_date: string;
  products: string[];
  branch: string;
  branches?: string[];
  branch_condition?: 'all' | 'include' | 'exclude';
  is_all_branches?: boolean;
  customer_group: string;
  customer_groups?: string[];
  group_condition?: 'all' | 'include' | 'exclude';
  is_all_customer_groups?: boolean;
  vehicle_brands?: string[];
  motorcycle_types?: string[];
  payment_types?: string[];
  sales_commission_percent?: number;
  is_active?: boolean;
}
