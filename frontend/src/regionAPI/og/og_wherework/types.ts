export interface OgWhereworkRecord {
  wherework_id: number;
  wherework_name: string;
}

export type OgWherework = OgWhereworkRecord;

export interface OgWhereworkListQuery {
  db?: string;
  table?: string;
}

export interface OgWhereworkResponse {
  wherework_id: number;
  wherework_name: string;
}


export type OgWhereworkListParams = OgWhereworkListQuery;
