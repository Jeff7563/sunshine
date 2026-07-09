export interface SlInterestRateRecord {
  id?: any; // auto-injected
  interest_rate_id: number;
  rate_value: number;
  effective_start_date: string;
  effective_end_date?: string;
  is_active: boolean;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  company_os_id?: number;
}

export type SlInterestRate = SlInterestRateRecord;

export interface CreateInterestRateUpsertPayload {
  rate_value: number;
  effective_start_date: string;
  effective_end_date?: string;
  is_active: boolean;
}

export type CreateInterestRateRequest = CreateInterestRateUpsertPayload;

export interface UpdateInterestRateUpsertPayload {
  rate_value?: number;
  effective_start_date?: string;
  effective_end_date?: string;
  is_active?: boolean;
}

export type UpdateInterestRateRequest = UpdateInterestRateUpsertPayload;


