// RegionAPI: API layer
// File: ctm\ctm_complimentary_item\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload } from './types';

interface BackendCtmComplimentaryItem {
  id: number;
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
}

const toCtmComplimentaryItemRecord = (item: BackendCtmComplimentaryItem): CtmComplimentaryItemRecord => ({
  id: item.id,
  code: item.code,
  name: item.name,
  score: item.score,
  remark: item.remark || '',
  is_active: item.is_active,
  min_age: item.min_age,
  max_age: item.max_age,
  min_income: item.min_income,
  max_income: item.max_income,
});

export const ctmComplimentaryItemAPI = {
  listComplimentaryItems: async (): Promise<CtmComplimentaryItemRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmComplimentaryItem[]> | BackendCtmComplimentaryItem[]>(
      '/api/ctm/customer-complimentary-items',
      { method: 'GET' },
      'Failed to fetch customer complimentary items'
    );
    return unwrapRows(res).map(toCtmComplimentaryItemRecord);
  },

  createComplimentaryItem: async (payload: CtmComplimentaryItemUpsertPayload): Promise<CtmComplimentaryItemRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmComplimentaryItem> | BackendCtmComplimentaryItem>(
      '/api/ctm/customer-complimentary-items',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer complimentary items'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmComplimentaryItemRecord(row);
  },

  updateComplimentaryItem: async (id: number, payload: CtmComplimentaryItemUpsertPayload): Promise<CtmComplimentaryItemRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmComplimentaryItem> | BackendCtmComplimentaryItem>(
      `/api/ctm/customer-complimentary-items/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer complimentary items'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmComplimentaryItemRecord(row);
  },

  deleteComplimentaryItem: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-complimentary-items/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer complimentary items'
    );
  },
};

