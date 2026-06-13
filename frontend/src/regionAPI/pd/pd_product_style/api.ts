// RegionAPI: API layer
// File: pd\pd_product_style\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductStyleRecord, PdProductStyleUpsertPayload } from './types';

export const pdProductStyleAPI = {
  listStyles: async (): Promise<PdProductStyleRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd-product-styles',
      { method: 'GET' },
      'Failed to fetch product styles'
    );
    return unwrapPdRows(res);
  },

  createStyle: async (payload: PdProductStyleUpsertPayload): Promise<PdProductStyleRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd-product-styles',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create product style'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product style');
    return row;
  },

  updateStyle: async (id: number, payload: PdProductStyleUpsertPayload): Promise<PdProductStyleRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd-product-styles/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update product style'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product style');
    return row;
  },

  deleteStyle: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd-product-styles/${id}`,
      { method: 'DELETE' },
      'Failed to delete product style'
    );
  },
};
