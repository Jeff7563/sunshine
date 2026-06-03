// RegionAPI: Type definitions
// File: doc\doc_img\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface DocImageRecord {
  id: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  ownerType?: string | null;
  ownerId?: string | null;
  createdAt: string;
  contentUrl: string;
}

export interface CreateDocImagePayload {
  fileName: string;
  mimeType: string;
  imageBase64: string;
  ownerType?: string;
  ownerId?: string;
}

export interface DocImageListQuery {
  ownerType?: string;
  ownerId?: string;
}
