export interface DocSetDocumentPrefixRecord {
  prefix_id: number;
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active: boolean;
}

export type DocSetDocumentPrefix = DocSetDocumentPrefixRecord;

export interface DocSetDocumentPrefixUpsertPayload {
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active?: boolean;
}

export type DocSetDocumentPrefixRequest = DocSetDocumentPrefixUpsertPayload;

export interface DocSetDocumentPrefixResponse {
  prefix_id: number;
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active: boolean;
}


