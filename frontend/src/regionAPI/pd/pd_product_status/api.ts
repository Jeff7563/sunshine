import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows, mapPdDbRow } from '../pd_shared';
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_status/statuses';

export const pdProductStatusAPI = {
  listStatuses: async (): Promise<PdProductStatusRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductStatusRecord[]> | PdProductStatusRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch status',
    );
    return unwrapPdRows(res).map((r) => mapPdDbRow(r, 'pd_product_status'));
  },

  createStatus: async (payload: PdProductStatusUpsertPayload): Promise<PdProductStatusRecord> => {
    const res = await requestJson<PdApiResponse<PdProductStatusRecord> | PdProductStatusRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create status',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create status');
    return mapPdDbRow(row, 'pd_product_status');
  },

  updateStatus: async (id: number, payload: PdProductStatusUpsertPayload): Promise<PdProductStatusRecord> => {
    const res = await requestJson<PdApiResponse<PdProductStatusRecord> | PdProductStatusRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update status',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update status');
    return mapPdDbRow(row, 'pd_product_status');
  },

  deleteStatus: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete status',
    );
  },
};
