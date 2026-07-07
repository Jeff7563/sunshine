// RegionAPI: Type definitions
// File: qrmc/motorcycle/types.ts
// Purpose: Frontend data models for the QR motorcycle module.

export interface Motorcycle {
  motorcycle_id: number;
  transfer_date: string | null;
  cc_motorcycle: string | null;
  model_motorcycle: string | null;
  name_model_motorcycle: string | null;
  mfg_motorcycle: string | null;
  serial_motorcycle: string | null;
  color_motorcycle: string | null;
  year_motorcycle: number | null;
  exp_tax: string | null;
  brand_motorcycle: string | null;
  chassis_motorcycle: string | null;
  mileage_motorcycle: number | null;
  license_motorcycle: string | null;
  cash_price_motorcycle: number | null;
  downpayment_motorcycle: number | null;
  grade_motorcycle: string | null;
  financed_amount_motorcycle: number | null;
  created_at: string | null;
  printed_status: number | null;
  printed_at: string | null;
  qr_printed_at: string | null;
  price_id: number | null;
  status_motorcycle_approve: string | null;
}

export interface ApproveStatus {
  motorcycle_approve_statuses_types_id: number;
  motorcycle_approve_statuses_types_code: string;
  motorcycle_approve_statuses_types_name: string;
}

export interface PaginatedMotorcycles {
  data: Motorcycle[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface MotorcycleListParams {
  page: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  duplicatesOnly?: boolean;
  status_motorcycle_approve?: string;
  brand?: string;
  grade?: string;
  model?: string;
  color?: string;
}
