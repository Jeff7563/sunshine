// RegionAPI: API layer
// File: pd\pd_product_unit_item\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductUnitItemRecord, PdProductUnitItemUpsertPayload } from './types';

export const pdProductUnitItemAPI = {
  listUnitItems: async (): Promise<PdProductUnitItemRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/pd_product_unit_item',
      { method: 'GET' },
      'Failed to fetch unit items'
    );
    return unwrapPdRows(res);
  },

  createUnitItem: async (payload: PdProductUnitItemUpsertPayload): Promise<PdProductUnitItemRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/pd_product_unit_item',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create unit item'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create unit item');
    return row;
  },

  updateUnitItem: async (id: number, payload: PdProductUnitItemUpsertPayload): Promise<PdProductUnitItemRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/pd_product_unit_item/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update unit item'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update unit item');
    return row;
  },

  deleteUnitItem: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/pd_product_unit_item/${id}`,
      { method: 'DELETE' },
      'Failed to delete unit item'
    );
  },
};
