export interface DocContractStatusTypeRecord {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}

export type DocContractStatusType = DocContractStatusTypeRecord;

export interface DocContractStatusTypeUpsertPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}

export type DocContractStatusTypeUpsertRequest = DocContractStatusTypeUpsertPayload;

export interface DocContractStatusTypeResponse {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active: boolean;
}


