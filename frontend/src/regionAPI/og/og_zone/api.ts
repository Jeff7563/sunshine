// RegionAPI: API layer
// File: og\og_zone\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { OgZoneListParams, OgZoneRecord } from './types';

interface BackendZoneRecord {
  ZoneID?: number;
  ZoneName?: string | null;
}

const buildQuery = (params?: OgZoneListParams): string => {
  const query = new URLSearchParams();
  query.set('db', params?.db ?? 'intranet');
  query.set('table', params?.table ?? 'zone');
  if (params?.wherework_id !== undefined) {
    query.set('wherework_id', String(params.wherework_id));
  }
  return query.toString();
};

export const ogZoneAPI = {
  list: async (params?: OgZoneListParams): Promise<OgZoneRecord[]> => {
    const res = await requestJson<ApiResponse<BackendZoneRecord[]> | BackendZoneRecord[]>(
      `/api/og-zone?${buildQuery(params)}`,
      { method: 'GET' },
      'Failed to fetch zone list'
    );

    return unwrapRows(res)
      .map((item) => ({
        zone_id: Number(item.ZoneID ?? 0),
        zone_name: item.ZoneName ?? '',
      }))
      .filter((item) => item.zone_id > 0 && item.zone_name.length > 0);
  },
};
