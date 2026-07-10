export interface SlPenaltyRateRecord {
  id?: number; // auto-injected
  penalty_rate_id: number;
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

export type SlPenaltyRate = SlPenaltyRateRecord;

export interface CreatePenaltyRateUpsertPayload {
  rate_value: number;
  effective_start_date: string;
  effective_end_date?: string;
  is_active: boolean;
}

export type CreatePenaltyRateRequest = CreatePenaltyRateUpsertPayload;

export interface UpdatePenaltyRateUpsertPayload {
  rate_value?: number;
  effective_start_date?: string;
  effective_end_date?: string;
  is_active?: boolean;
}

export type UpdatePenaltyRateRequest = UpdatePenaltyRateUpsertPayload;


