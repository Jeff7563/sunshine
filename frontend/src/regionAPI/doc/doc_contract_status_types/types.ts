export interface DocContractStatusTypeRecord {
  id: number;
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
}

export interface DocContractStatusTypeUpsertPayload {
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
}
