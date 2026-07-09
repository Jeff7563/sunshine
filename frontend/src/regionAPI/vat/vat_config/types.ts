export interface VatConfigRecord {
  id?: number;
  vat_config_id?: number;
  rate: number;
  is_active: boolean;
}

export type VatConfig = VatConfigRecord;

export interface VatConfigUpsertUpsertPayload {
  rate: number;
  is_active?: boolean;
}

export type VatConfigUpsertRequest = VatConfigUpsertUpsertPayload;

export interface VatConfigListQuery {
  include_inactive?: boolean;
}

export interface VatConfigResponse {
  vat_config_id?: number;
  rate: number;
  is_active: boolean;
}


