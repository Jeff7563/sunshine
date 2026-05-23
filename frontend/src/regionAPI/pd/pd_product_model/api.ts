// RegionAPI: API layer
// File: pd\pd_product_model\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductModelRecord, PdProductModelUpsertPayload } from './types';

export const pdProductModelAPI = {
  listModels: async (brandId?: number): Promise<PdProductModelRecord[]> => {
    const query = brandId ? `?brand_id=${brandId}` : '';
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      `/api/pd/pd_product_setup_model/models${query}`,
      { method: 'GET' },
      'Failed to fetch product models'
    );
    return unwrapPdRows(res);
  },

  createModel: async (payload: PdProductModelUpsertPayload): Promise<PdProductModelRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd/pd_product_setup_model/models',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create product model'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product model');
    return row;
  },

  updateModel: async (id: number, payload: PdProductModelUpsertPayload): Promise<PdProductModelRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd/pd_product_setup_model/models/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update product model'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product model');
    return row;
  },

  deleteModel: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_model/models/${id}`,
      { method: 'DELETE' },
      'Failed to delete product model'
    );
  },
};
