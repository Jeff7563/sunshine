// RegionAPI: API layer
// File: ctm\ctm_group\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmGroupRecord, CtmGroupUpsertPayload } from './types';

interface CtmGroupResponse {
  id: number;
  code: string;
  name: string;
  discount?: number;
  remark?: string;
  is_active: boolean;
}

const toCtmGroupRecord = (item: CtmGroupResponse): CtmGroupRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
  discount: typeof item.discount === 'number' ? item.discount : 0,
  remark: item.remark || '',
  is_active: item.is_active,
});

export const ctmGroupAPI = {
  listGroups: async (): Promise<CtmGroupRecord[]> => {
    const res = await requestJson<ApiResponse<CtmGroupResponse[]> | CtmGroupResponse[]>(
      '/api/ctm/customer-groups',
      { method: 'GET' },
      'Failed to fetch customer groups'
    );
    return unwrapRows(res).map(toCtmGroupRecord);
  },

  createGroup: async (payload: CtmGroupUpsertPayload): Promise<CtmGroupRecord> => {
    const res = await requestJson<ApiResponse<CtmGroupResponse> | CtmGroupResponse>(
      '/api/ctm/customer-groups',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer group'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create customer group');
    return toCtmGroupRecord(row);
  },

  updateGroup: async (id: number, payload: CtmGroupUpsertPayload): Promise<CtmGroupRecord> => {
    const res = await requestJson<ApiResponse<CtmGroupResponse> | CtmGroupResponse>(
      `/api/ctm/customer-groups/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer group'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update customer group');
    return toCtmGroupRecord(row);
  },

  deleteGroup: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-groups/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer group'
    );
  },
};
