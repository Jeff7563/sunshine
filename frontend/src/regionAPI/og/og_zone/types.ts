export interface OgZoneRecord {
  zone_id: number;
  zone_name: string;
}

export type OgZone = OgZoneRecord;

export interface OgZoneListQuery {
  db?: string;
  table?: string;
  wherework_id?: number;
}

export interface OgZoneResponse {
  zone_id: number;
  zone_name: string;
}


export type OgZoneListParams = OgZoneListQuery;
