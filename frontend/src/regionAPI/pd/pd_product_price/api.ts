// RegionAPI: API layer
// File: pd\pd_product_price\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductPriceRecord, PdProductPriceUpsertPayload } from './types';

export const pdProductPriceAPI = {
  listPrices: async (): Promise<PdProductPriceRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductPriceRecord[]> | PdProductPriceRecord[]>(
      '/api/pd/pd_product_setup_price/prices',
      { method: 'GET' },
      'Failed to fetch product prices'
    );
    return unwrapPdRows(res);
  },

  createPrice: async (payload: PdProductPriceUpsertPayload): Promise<PdProductPriceRecord> => {
    const res = await requestJson<PdApiResponse<PdProductPriceRecord> | PdProductPriceRecord>(
      '/api/pd/pd_product_setup_price/prices',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create product price'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product price');
    return row;
  },

  updatePrice: async (id: number, payload: PdProductPriceUpsertPayload): Promise<PdProductPriceRecord> => {
    const res = await requestJson<PdApiResponse<PdProductPriceRecord> | PdProductPriceRecord>(
      `/api/pd/pd_product_setup_price/prices/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update product price'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product price');
    return row;
  },

  deletePrice: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_price/prices/${id}`,
      { method: 'DELETE' },
      'Failed to delete product price'
    );
  },
};
