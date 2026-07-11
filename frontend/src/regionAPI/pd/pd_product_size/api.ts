import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows, mapPdDbRow } from '../pd_shared';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_size/sizes';

export const pdProductSizeAPI = {
  listSizes: async (): Promise<PdProductSizeRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductSizeRecord[]> | PdProductSizeRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch size',
    );
    return unwrapPdRows(res).map((r) => mapPdDbRow(r, 'pd_product_size'));
  },

  createSize: async (payload: PdProductSizeUpsertPayload): Promise<PdProductSizeRecord> => {
    const res = await requestJson<PdApiResponse<PdProductSizeRecord> | PdProductSizeRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create size',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create size');
    return mapPdDbRow(row, 'pd_product_size');
  },

  updateSize: async (id: number, payload: PdProductSizeUpsertPayload): Promise<PdProductSizeRecord> => {
    const res = await requestJson<PdApiResponse<PdProductSizeRecord> | PdProductSizeRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update size',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update size');
    return mapPdDbRow(row, 'pd_product_size');
  },

  deleteSize: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete size',
    );
  },
};
