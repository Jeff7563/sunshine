// RegionAPI: Types
// File: sl\sl_interest_rates\types.ts

export interface SlInterestRateRecord {
  id: number;
  rate_value: number;
  effective_start_date: string;
  effective_end_date?: string | null;
  is_active: boolean;
  company_os_id?: number | null;
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  updated_by?: string | null;
}

export interface SlInterestRateUpsertPayload {
  rate_value: number;
  effective_start_date: string;
  effective_end_date?: string | null;
  is_active: boolean;
}
