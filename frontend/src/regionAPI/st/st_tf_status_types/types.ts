export interface StTfStatusTypesRecord {
  id: number;
  name: string;
  code?: string;
}

export type StTfStatusTypes = StTfStatusTypesRecord;

export interface StTfStatusTypesUpsertPayload {
  id?: number;
  name: string;
  code?: string;
}

export type StTfStatusTypesRequest = StTfStatusTypesUpsertPayload;

export interface StTfStatusTypesResponse {
  id: number;
  name: string;
  code?: string;
}

