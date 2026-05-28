// RegionAPI: API layer
// File: og\og_branch\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { OgBranchListParams, OgBranchRecord } from './types';

interface BackendOgBranch {
  BranchID?: number;
  WhereworkID?: number | null;
  WhereworkName?: string | null;
  BranchName?: string | null;
  BranchCode?: string | null;
  BranchStatus?: number | null;
  ZoneID?: number | null;
  ZoneName?: string | null;
  ProvinceID?: number | null;
  ProvinceName?: string | null;
}

const toOgBranchRecord = (item: BackendOgBranch): OgBranchRecord => ({
  branch_id: Number(item.BranchID ?? 0),
  wherework_id: item.WhereworkID ?? null,
  wherework_name: item.WhereworkName ?? '',
  branch_name: item.BranchName ?? '',
  branch_code: item.BranchCode ?? '',
  branch_status: item.BranchStatus ?? null,
  zone_id: item.ZoneID ?? null,
  zone_name: item.ZoneName ?? '',
  province_id: item.ProvinceID ?? null,
  province_name: item.ProvinceName ?? '',

});

const buildQueryString = (params?: OgBranchListParams): string => {
  const query = new URLSearchParams();
  query.set('db', params?.db ?? 'intranet');
  query.set('table', params?.table ?? 'branch');

  if (params?.branch_id !== undefined) query.set('branch_id', String(params.branch_id));
  if (params?.wherework_id !== undefined) query.set('wherework_id', String(params.wherework_id));
  if (params?.zone_id !== undefined) query.set('zone_id', String(params.zone_id));
  if (params?.province_id !== undefined) query.set('province_id', String(params.province_id));
  if (params?.branch_status !== undefined) query.set('branch_status', String(params.branch_status));

  return query.toString();
};

export const ogBranchAPI = {
  list: async (params?: OgBranchListParams): Promise<OgBranchRecord[]> => {
    const qs = buildQueryString(params);
    const res = await requestJson<ApiResponse<BackendOgBranch[]> | BackendOgBranch[]>(
      `/api/og-branch?${qs}`,
      { method: 'GET' },
      'Failed to fetch branch list'
    );

    return unwrapRows(res).map(toOgBranchRecord);
  },

  listByCascade: async (params: {
    wherework_id?: number;
    zone_id?: number;
    province_id?: number;
    branch_status?: number;
  }): Promise<OgBranchRecord[]> => {
    return ogBranchAPI.list(params);
  },
};
