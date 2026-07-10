export interface DocContractStatusTypeRecord {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}

export type DocContractStatusType = DocContractStatusTypeRecord;

export interface DocContractStatusTypeUpsertUpsertPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}

export type DocContractStatusTypeUpsertRequest = DocContractStatusTypeUpsertUpsertPayload;

export interface DocContractStatusTypeResponse {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active: boolean;
}


