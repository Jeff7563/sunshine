export interface DocPurposeRecord {
  purpose_id: number;
  purpose_key: string;
  label: string;
  description?: string;
  is_active: boolean;
  sort_order: number;
}

export interface DocPurposePayload {
  purpose_key: string;
  label: string;
  description?: string;
  is_active?: boolean;
  sort_order?: number;
}
