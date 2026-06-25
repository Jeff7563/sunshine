import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlActivityRecord, SlActivityUpsertPayload } from './types';

export const slActivityAPI = {
  list: async (): Promise<SlActivityRecord[]> => {
    const res = await requestJson<SlApiResponse<SlActivityRecord[]> | SlActivityRecord[]>(
      '/api/sl/sl_activity',
      { method: 'GET' },
      'Failed to fetch activities'
    );
    return unwrapSlRows(res);
  },

  create: async (payload: SlActivityUpsertPayload): Promise<SlActivityRecord> => {
    const res = await requestJson<SlApiResponse<SlActivityRecord> | SlActivityRecord>(
      '/api/sl/sl_activity',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create activity'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create activity');
    return row;
  },

  update: async (id: number, payload: SlActivityUpsertPayload): Promise<SlActivityRecord> => {
    const res = await requestJson<SlApiResponse<SlActivityRecord> | SlActivityRecord>(
      `/api/sl/sl_activity/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update activity'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update activity');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/sl_activity/${id}`, { method: 'DELETE' }, 'Failed to delete activity');
  },
};
