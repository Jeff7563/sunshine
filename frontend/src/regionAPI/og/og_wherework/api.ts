// RegionAPI: API layer
// File: og\og_wherework\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { OgWhereworkListParams, OgWhereworkRecord } from './types';

interface BackendWhereworkRecord {
  WhereworkID?: number;
  WhereworkName?: string | null;
}

const buildQuery = (params?: OgWhereworkListParams): string => {
  const query = new URLSearchParams();
  query.set('db', params?.db ?? 'intranet');
  query.set('table', params?.table ?? 'wherework');
  return query.toString();
};

export const ogWhereworkAPI = {
  list: async (params?: OgWhereworkListParams): Promise<OgWhereworkRecord[]> => {
    const res = await requestJson<ApiResponse<BackendWhereworkRecord[]> | BackendWhereworkRecord[]>(
      `/api/og-wherework?${buildQuery(params)}`,
      { method: 'GET' },
      'Failed to fetch wherework list'
    );

    return unwrapRows(res)
      .map((item) => ({
        wherework_id: Number(item.WhereworkID ?? 0),
        wherework_name: item.WhereworkName ?? '',
      }))
      .filter((item) => item.wherework_id > 0 && item.wherework_name.length > 0);
  },
};
