export interface DocImageRecord {
  doc_img_id: number;
  file_name: string;
  mime_type: string;
  file_size: number;
  owner_type?: string;
  owner_id?: string;
  created_at: string;
}

export type DocImage = DocImageRecord;

export interface DocImageContentRecord {
  file_name: string;
  mime_type: string;
  image_data: number[];
}

export type DocImageContent = DocImageContentRecord;

export interface CreateDocImageUpsertPayload {
  file_name: string;
  mime_type: string;
  image_base64: string;
  owner_type?: string;
  owner_id?: string;
}

export type CreateDocImageRequest = CreateDocImageUpsertPayload;

export interface DocImageListQuery {
  owner_type?: string;
  owner_id?: string;
}

export interface DocImageResponse {
  doc_img_id: number;
  file_name: string;
  mime_type: string;
  file_size: number;
  owner_type?: string;
  owner_id?: string;
  created_at: string;
  content_url: string;
}


export type CreateDocImagePayload = CreateDocImageUpsertPayload;
