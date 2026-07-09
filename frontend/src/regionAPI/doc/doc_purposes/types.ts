export interface DocPurposeRecord {
  purpose_id: number;
  purpose_key: string;
  label: string;
  description?: string;
  is_active: boolean;
  sort_order: number;
}

export type DocPurpose = DocPurposeRecord;

export interface DocPurposeUpsertPayload {
  purpose_key: string;
  label: string;
  description?: string;
  is_active?: boolean;
  sort_order?: number;
}

export type DocPurposeRequest = DocPurposeUpsertPayload;

export interface DocPurposeResponse {
  purpose_id: number;
  purpose_key: string;
  label: string;
  description?: string;
  is_active: boolean;
  sort_order: number;
}


export type DocPurposePayload = DocPurposeUpsertPayload;
