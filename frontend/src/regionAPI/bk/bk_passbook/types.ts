export interface BkPassbookRecord {
  id?: number;
  bk_passbook_id?: number;
  account_number: string;
  bank_code: string;
  bank_name: string;
  description: string;
  account_code: string;
  account_name: string;
  notes: string;
  is_active: boolean;
}

export type BkPassbook = BkPassbookRecord;

export interface BkPassbookUpsertUpsertPayload {
  account_number: string;
  bank_code: string;
  bank_name: string;
  description: string;
  account_code?: string;
  account_name?: string;
  notes?: string;
  is_active?: boolean;
}

export type BkPassbookUpsertRequest = BkPassbookUpsertUpsertPayload;

export interface BkPassbookListQuery {
  include_inactive?: boolean;
}

export interface BkPassbookResponse {
  bk_passbook_id?: number;
  account_number: string;
  bank_code: string;
  bank_name: string;
  description: string;
  account_code: string;
  account_name: string;
  notes: string;
  is_active: boolean;
}


