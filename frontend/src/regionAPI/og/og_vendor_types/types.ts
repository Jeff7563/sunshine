export interface OgVendorTypesRecord {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export type OgVendorTypes = OgVendorTypesRecord;

export interface OgVendorTypesUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}

export type OgVendorTypesRequest = OgVendorTypesUpsertPayload;

export interface OgVendorTypesResponse {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

