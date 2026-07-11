import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows, mapPdDbRow } from '../pd_shared';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_color/colors';

export const pdProductColorAPI = {
  listColors: async (brandId?: number): Promise<PdProductColorRecord[]> => {
    const url = brandId ? `${ENDPOINT}?brand_id=${brandId}` : ENDPOINT;
    const res = await requestJson<PdApiResponse<PdProductColorRecord[]> | PdProductColorRecord[]>(
      url,
      { method: 'GET' },
      'Failed to fetch color',
    );
    return unwrapPdRows(res).map((r) => mapPdDbRow(r, 'pd_product_color'));
  },

  createColor: async (payload: PdProductColorUpsertPayload): Promise<PdProductColorRecord> => {
    const res = await requestJson<PdApiResponse<PdProductColorRecord> | PdProductColorRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create color',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create color');
    return mapPdDbRow(row, 'pd_product_color');
  },

  updateColor: async (id: number, payload: PdProductColorUpsertPayload): Promise<PdProductColorRecord> => {
    const res = await requestJson<PdApiResponse<PdProductColorRecord> | PdProductColorRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update color',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update color');
    return mapPdDbRow(row, 'pd_product_color');
  },

  deleteColor: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete color',
    );
  },
};
