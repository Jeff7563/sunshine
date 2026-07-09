import { ProductStyleRecord } from '@/regionAPI/pd/pd_product_style/types';
import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductStyleItemRecord, ProductStyleUpsertPayload } from './types';

const ENDPOINT = '/api/pd-product-styles';

export const pdProductStyleAPI = {
  listStyles: async (): Promise<ProductStyleRecord[]> => {
    const res = await requestJson<PdApiResponse<ProductStyleRecord[]> | ProductStyleRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch style',
    );
    return unwrapPdRows(res);
  },

  createStyle: async (payload: ProductStyleUpsertPayload): Promise<ProductStyleRecord> => {
    const res = await requestJson<PdApiResponse<ProductStyleRecord> | ProductStyleRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create style',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create style');
    return row;
  },

  updateStyle: async (id: number, payload: ProductStyleUpsertPayload): Promise<ProductStyleRecord> => {
    const res = await requestJson<PdApiResponse<ProductStyleRecord> | ProductStyleRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update style',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update style');
    return row;
  },

  deleteStyle: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete style',
    );
  },
};
