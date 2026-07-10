export interface PrFreebieRecord {
  pr_freebie_id: number;
  freebie_code: string;
  freebie_name: string;
  description: string;
  amount: number;
  is_active: boolean;
}

export type PrFreebie = PrFreebieRecord;

export interface PrFreebieUpsertUpsertPayload {
  freebie_code: string;
  freebie_name: string;
  description?: string;
  amount?: number;
  is_active?: boolean;
}

export type PrFreebieUpsertRequest = PrFreebieUpsertUpsertPayload;

export interface PrFreebieListQuery {
  include_inactive?: boolean;
}

export interface PrFreebieResponse {
  pr_freebie_id: number;
  freebie_code: string;
  freebie_name: string;
  description: string;
  amount: number;
  is_active: boolean;
}


