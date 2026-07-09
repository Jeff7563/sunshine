export interface OgOrgTypesRecord {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export type OgOrgTypes = OgOrgTypesRecord;

export interface OgOrgTypesUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}

export type OgOrgTypesRequest = OgOrgTypesUpsertPayload;

export interface OgOrgTypesResponse {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

