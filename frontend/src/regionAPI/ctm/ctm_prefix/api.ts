// RegionAPI: API layer
// File: ctm\ctm_prefix\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmPrefixRecord, CtmPrefixUpsertPayload } from './types';

interface CtmPrefixResponse {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active: boolean;
}

const toCtmPrefixRecord = (item: CtmPrefixResponse): CtmPrefixRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
  remark: item.remark || '',
  is_active: item.is_active,
});

export const ctmPrefixAPI = {
  listPrefixes: async (): Promise<CtmPrefixRecord[]> => {
    const res = await requestJson<ApiResponse<CtmPrefixResponse[]> | CtmPrefixResponse[]>(
      '/api/ctm/name-prefixes',
      { method: 'GET' },
      'Failed to fetch customer name prefixes'
    );
    return unwrapRows(res).map(toCtmPrefixRecord);
  },

  createPrefix: async (payload: CtmPrefixUpsertPayload): Promise<CtmPrefixRecord> => {
    const res = await requestJson<ApiResponse<CtmPrefixResponse> | CtmPrefixResponse>(
      '/api/ctm/name-prefixes',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer name prefix'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create customer name prefix');
    return toCtmPrefixRecord(row);
  },

  updatePrefix: async (id: number, payload: CtmPrefixUpsertPayload): Promise<CtmPrefixRecord> => {
    const res = await requestJson<ApiResponse<CtmPrefixResponse> | CtmPrefixResponse>(
      `/api/ctm/name-prefixes/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer name prefix'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update customer name prefix');
    return toCtmPrefixRecord(row);
  },

  deletePrefix: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/name-prefixes/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer name prefix'
    );
  },
};
