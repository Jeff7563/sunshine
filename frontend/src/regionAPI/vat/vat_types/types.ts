export interface VatTypesRecord {
  is_active?: boolean;
  id: number;
  name: string;
  code?: string;
}

export type VatTypes = VatTypesRecord;

export interface VatTypesUpsertPayload {
  is_active?: boolean;
  id?: number;
  name: string;
  code?: string;
}

export type VatTypesRequest = VatTypesUpsertPayload;

export interface VatTypesResponse {
  id: number;
  name: string;
  code?: string;
}

