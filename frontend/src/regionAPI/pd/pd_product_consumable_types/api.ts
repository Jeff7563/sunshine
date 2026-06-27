// RegionAPI: API layer
// File: pd\pd_product_consumable_types\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload } from './types';

export const pdProductConsumableTypesAPI = {
  listConsumables: async (): Promise<PdProductConsumableTypesRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd-product-consumable-types',
      { method: 'GET' },
      'Failed to fetch consumable types'
    );
    return unwrapPdRows(res);
  },

  createConsumable: async (payload: PdProductConsumableTypesUpsertPayload): Promise<PdProductConsumableTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd-product-consumable-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create consumable type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create consumable type');
    return row;
  },

  updateConsumable: async (id: number, payload: PdProductConsumableTypesUpsertPayload): Promise<PdProductConsumableTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd-product-consumable-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update consumable type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update consumable type');
    return row;
  },

  deleteConsumable: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd-product-consumable-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete consumable type'
    );
  },
};
