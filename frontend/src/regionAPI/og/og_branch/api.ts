// RegionAPI: API layer
// File: og\og_branch\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { 
  OgBranchListParams, 
  OgBranchRecord, 
  CreateOgBranchRequest, 
  UpdateOgBranchRequest 
} from './types';

const buildQueryString = (params?: OgBranchListParams): string => {
  const query = new URLSearchParams();
  
  if (params?.search) query.set('search', params.search);
  if (params?.province_id !== undefined) query.set('province_id', String(params.province_id));
  if (params?.branch_status !== undefined) query.set('branch_status', String(params.branch_status));

  return query.toString();
};

export const ogBranchAPI = {
  list: async (params?: OgBranchListParams): Promise<OgBranchRecord[]> => {
    const qs = buildQueryString(params);
    const res = await requestJson<ApiResponse<OgBranchRecord[]> | OgBranchRecord[]>(
      `/api/og-branch?${qs}`,
      { method: 'GET' },
      'Failed to fetch branch list'
    );

    return unwrapRows(res);
  },

  getById: async (id: number): Promise<OgBranchRecord> => {
    const res = await requestJson<ApiResponse<OgBranchRecord>>(
      `/api/og-branch/${id}`,
      { method: 'GET' },
      'Failed to fetch branch'
    );
    // requestJson already parses the JSON, and assuming ApiResponse structure has data field:
    // If it's unwrapped by an interceptor, it might directly be the record.
    return (res as any).data ?? res;
  },

  create: async (data: CreateOgBranchRequest): Promise<number> => {
    const res = await requestJson<ApiResponse<number>>(
      `/api/og-branch`,
      { 
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to create branch'
    );
    return (res as any).data ?? res;
  },

  update: async (id: number, data: UpdateOgBranchRequest): Promise<boolean> => {
    const res = await requestJson<ApiResponse<boolean>>(
      `/api/og-branch/${id}`,
      { 
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to update branch'
    );
    return (res as any).data ?? res;
  },

  delete: async (id: number): Promise<boolean> => {
    const res = await requestJson<ApiResponse<boolean>>(
      `/api/og-branch/${id}`,
      { method: 'DELETE' },
      'Failed to delete branch'
    );
    return (res as any).data ?? res;
  }
};
