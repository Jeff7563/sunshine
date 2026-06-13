export interface StTfStatusTypesRecord {
  id: number;
  name: string;
  code?: string;
}

export interface StTfStatusTypesUpsertPayload {
  name: string;
  code?: string;
}
