// RegionAPI: API layer
// File: og\og_province\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { OgProvinceListParams, OgProvinceRecord } from './types';

interface BackendProvinceRecord {
  ProvinceID?: number;
  ProvinceName?: string | null;
}

const buildQuery = (params?: OgProvinceListParams): string => {
  const query = new URLSearchParams();
  query.set('db', params?.db ?? 'intranet');
  query.set('table', params?.table ?? 'province');
  if (params?.wherework_id !== undefined) {
    query.set('wherework_id', String(params.wherework_id));
  }
  if (params?.zone_id !== undefined) {
    query.set('zone_id', String(params.zone_id));
  }
  return query.toString();
};

export const ogProvinceAPI = {
  list: async (params?: OgProvinceListParams): Promise<OgProvinceRecord[]> => {
    const res = await requestJson<ApiResponse<BackendProvinceRecord[]> | BackendProvinceRecord[]>(
      `/api/og-province?${buildQuery(params)}`,
      { method: 'GET' },
      'Failed to fetch province list'
    );

    return unwrapRows(res)
      .map((item) => ({
        province_id: Number(item.ProvinceID ?? 0),
        province_name: item.ProvinceName ?? '',
      }))
      .filter((item) => item.province_id > 0 && item.province_name.length > 0);
  },
};
