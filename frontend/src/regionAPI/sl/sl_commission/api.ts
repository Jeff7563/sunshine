import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlCommissionRecord, SlCommissionUpsertPayload } from './types';

export const slCommissionAPI = {
  list: async (): Promise<SlCommissionRecord[]> => {
    const res = await requestJson<SlApiResponse<SlCommissionRecord[]> | SlCommissionRecord[]>(
      '/api/sl/sl_commission',
      { method: 'GET' },
      'Failed to fetch commissions'
    );
    return unwrapSlRows(res);
  },

  create: async (payload: SlCommissionUpsertPayload): Promise<SlCommissionRecord> => {
    const res = await requestJson<SlApiResponse<SlCommissionRecord> | SlCommissionRecord>(
      '/api/sl/sl_commission',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create commission'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create commission');
    return row;
  },

  update: async (id: number, payload: SlCommissionUpsertPayload): Promise<SlCommissionRecord> => {
    const res = await requestJson<SlApiResponse<SlCommissionRecord> | SlCommissionRecord>(
      `/api/sl/sl_commission/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update commission'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update commission');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/sl_commission/${id}`, { method: 'DELETE' }, 'Failed to delete commission');
  },
};
