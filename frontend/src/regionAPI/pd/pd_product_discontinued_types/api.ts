// RegionAPI: API layer
// File: pd\pd_product_discontinued_types\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductDiscontinuedTypesRecord, PdProductDiscontinuedTypesUpsertPayload } from './types';

export const pdProductDiscontinuedTypesAPI = {
  listDiscontinuedTypes: async (): Promise<PdProductDiscontinuedTypesRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd-product-discontinued-types',
      { method: 'GET' },
      'Failed to fetch discontinued types'
    );
    return unwrapPdRows(res);
  },

  createDiscontinuedType: async (payload: PdProductDiscontinuedTypesUpsertPayload): Promise<PdProductDiscontinuedTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd-product-discontinued-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create discontinued type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create discontinued type');
    return row;
  },

  updateDiscontinuedType: async (id: number, payload: PdProductDiscontinuedTypesUpsertPayload): Promise<PdProductDiscontinuedTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd-product-discontinued-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update discontinued type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update discontinued type');
    return row;
  },

  deleteDiscontinuedType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd-product-discontinued-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete discontinued type'
    );
  },
};
