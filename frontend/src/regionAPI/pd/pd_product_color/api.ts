// RegionAPI: API layer
// File: pd\pd_product_color\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';

export const pdProductColorAPI = {
  listColors: async (): Promise<PdProductColorRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd/pd_product_setup_color/colors',
      { method: 'GET' },
      'Failed to fetch colors'
    );
    return unwrapPdRows(res);
  },

  createColor: async (payload: PdProductColorUpsertPayload): Promise<PdProductColorRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd/pd_product_setup_color/colors',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create color'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create color');
    return row;
  },

  updateColor: async (id: number, payload: PdProductColorUpsertPayload): Promise<PdProductColorRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd/pd_product_setup_color/colors/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update color'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update color');
    return row;
  },

  deleteColor: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_color/colors/${id}`,
      { method: 'DELETE' },
      'Failed to delete color'
    );
  },
};
