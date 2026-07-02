import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlOtherWorkFormData, SlOtherWorkRecord } from './types';

const ENDPOINT = '/setup-sell/other-work';

export const slOtherWorkAPI = {
  getAll: async (): Promise<SlOtherWorkRecord[]> => {
    const res = await requestJson<SlApiResponse<SlOtherWorkRecord[]> | SlOtherWorkRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch other work items',
    );
    return unwrapSlRows(res);
  },

  create: async (data: SlOtherWorkFormData): Promise<SlOtherWorkRecord> => {
    const res = await requestJson<SlApiResponse<SlOtherWorkRecord> | SlOtherWorkRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create other work items',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create other work items');
    return row;
  },

  update: async (id: number, data: SlOtherWorkFormData): Promise<SlOtherWorkRecord> => {
    const res = await requestJson<SlApiResponse<SlOtherWorkRecord> | SlOtherWorkRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update other work items',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update other work items');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete other work items',
    );
  },
};

export { slOtherWorkAPI as otherWorkApi };
