// RegionAPI: Type definitions
// File: og\og_wherework\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface OgWhereworkRecord {
  wherework_id: number;
  wherework_name: string;
}

export interface OgWhereworkListParams {
  db?: 'intranet';
  table?: 'wherework';
}
