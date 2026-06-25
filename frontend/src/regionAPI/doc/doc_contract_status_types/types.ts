export interface DocContractStatusTypeRecord {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}

export interface DocContractStatusTypeUpsertPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
