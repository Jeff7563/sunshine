export interface DocSetDocumentPrefixRecord {
  prefix_id: number;
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active: boolean;
}

export interface DocSetDocumentPrefixPayload {
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active?: boolean;
}

