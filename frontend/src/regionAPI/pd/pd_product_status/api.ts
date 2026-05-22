// RegionAPI: API layer
// File: pd\pd_product_status\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';

export const pdProductStatusAPI = {
  listStatuses: async (): Promise<PdProductStatusRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd/pd_product_setup_status/statuses',
      { method: 'GET' },
      'Failed to fetch statuses'
    );
    return unwrapPdRows(res);
  },

  createStatus: async (payload: PdProductStatusUpsertPayload): Promise<PdProductStatusRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd/pd_product_setup_status/statuses',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create status'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create status');
    return row;
  },

  updateStatus: async (id: number, payload: PdProductStatusUpsertPayload): Promise<PdProductStatusRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd/pd_product_setup_status/statuses/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update status'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update status');
    return row;
  },

  deleteStatus: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_status/statuses/${id}`,
      { method: 'DELETE' },
      'Failed to delete status'
    );
  },
};
