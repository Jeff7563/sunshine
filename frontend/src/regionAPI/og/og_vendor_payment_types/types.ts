export interface OgVendorPaymentTypesRecord {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export type OgVendorPaymentTypes = OgVendorPaymentTypesRecord;

export interface OgVendorPaymentTypesUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}

export type OgVendorPaymentTypesRequest = OgVendorPaymentTypesUpsertPayload;

export interface OgVendorPaymentTypesResponse {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

