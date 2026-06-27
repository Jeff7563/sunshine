export interface CtmCountryRecord {
  id: number;
  code: string;
  name: string;
}

export interface CtmCountryUpsertPayload {
  code: string;
  name: string;
}
