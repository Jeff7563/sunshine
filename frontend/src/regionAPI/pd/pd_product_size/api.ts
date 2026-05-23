// RegionAPI: API layer
// File: pd\pd_product_size\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';

export const pdProductSizeAPI = {
  listSizes: async (): Promise<PdProductSizeRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd/pd_product_setup_size/sizes',
      { method: 'GET' },
      'Failed to fetch sizes'
    );
    return unwrapPdRows(res);
  },

  createSize: async (payload: PdProductSizeUpsertPayload): Promise<PdProductSizeRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd/pd_product_setup_size/sizes',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create size'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create size');
    return row;
  },

  updateSize: async (id: number, payload: PdProductSizeUpsertPayload): Promise<PdProductSizeRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd/pd_product_setup_size/sizes/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update size'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update size');
    return row;
  },

  deleteSize: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_size/sizes/${id}`,
      { method: 'DELETE' },
      'Failed to delete size'
    );
  },
};
