// RegionAPI: Type definitions
// File: ctm\ctm_customers\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmCustomerRecord {
  id: number;
  customerCode: string;
  idCardPicture?: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
}

export type CtmCustomerUpsertPayload = Record<string, unknown>;

export interface CtmCustomerPhotoUploadPayload {
  fileName: string;
  mimeType: string;
  imageBase64: string;
}

export interface CtmCustomerPhotoUploadResult {
  customerId: number;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
}
