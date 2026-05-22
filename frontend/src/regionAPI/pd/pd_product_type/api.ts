// RegionAPI: API layer
// File: pd\pd_product_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductTypeRecord, PdProductTypeUpsertPayload } from './types';

export const pdProductTypeAPI = {
  listProductTypes: async (): Promise<PdProductTypeRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductTypeRecord[]> | PdProductTypeRecord[]>(
      '/api/pd/pd_product_setup_product_type/product-types',
      { method: 'GET' },
      'Failed to fetch product types'
    );
    return unwrapPdRows(res);
  },

  createProductType: async (payload: PdProductTypeUpsertPayload): Promise<PdProductTypeRecord> => {
    const res = await requestJson<PdApiResponse<PdProductTypeRecord> | PdProductTypeRecord>(
      '/api/pd/pd_product_setup_product_type/product-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create product type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product type');
    return row;
  },

  updateProductType: async (id: number, payload: PdProductTypeUpsertPayload): Promise<PdProductTypeRecord> => {
    const res = await requestJson<PdApiResponse<PdProductTypeRecord> | PdProductTypeRecord>(
      `/api/pd/pd_product_setup_product_type/product-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update product type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product type');
    return row;
  },

  deleteProductType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_product_type/product-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete product type'
    );
  },
};
