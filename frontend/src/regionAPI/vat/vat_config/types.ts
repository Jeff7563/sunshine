export interface VatConfigRecord {
  id?: number;
  vat_config_id?: number;
  rate: number;
  is_active: boolean;
}

export type VatConfig = VatConfigRecord;

export interface VatConfigUpsertPayload {
  rate: number;
  is_active?: boolean;
}

export type VatConfigUpsertRequest = VatConfigUpsertPayload;

export interface VatConfigListQuery {
  include_inactive?: boolean;
}

export interface VatConfigResponse {
  vat_config_id?: number;
  rate: number;
  is_active: boolean;
}


