import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlTypesSellRecord, SlTypesSellUpsertPayload } from './types';

export const slTypesSellAPI = {
  list: async (): Promise<SlTypesSellRecord[]> => {
    const res = await requestJson<SlApiResponse<SlTypesSellRecord[]> | SlTypesSellRecord[]>(
      '/api/sl/sl_types_sell',
      { method: 'GET' },
      'Failed to fetch sell types'
    );
    return unwrapSlRows(res);
  },

  create: async (payload: SlTypesSellUpsertPayload): Promise<SlTypesSellRecord> => {
    const res = await requestJson<SlApiResponse<SlTypesSellRecord> | SlTypesSellRecord>(
      '/api/sl/sl_types_sell',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create sell type'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create sell type');
    return row;
  },

  update: async (id: number, payload: SlTypesSellUpsertPayload): Promise<SlTypesSellRecord> => {
    const res = await requestJson<SlApiResponse<SlTypesSellRecord> | SlTypesSellRecord>(
      `/api/sl/sl_types_sell/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update sell type'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update sell type');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/sl_types_sell/${id}`, { method: 'DELETE' }, 'Failed to delete sell type');
  },
};
