import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlDownPaymentRecord, SlDownPaymentUpsertPayload } from './types';

export const slDownPaymentAPI = {
  list: async (): Promise<SlDownPaymentRecord[]> => {
    const res = await requestJson<SlApiResponse<SlDownPaymentRecord[]> | SlDownPaymentRecord[]>(
      '/api/sl/sl_down_payment',
      { method: 'GET' },
      'Failed to fetch down payments'
    );
    return unwrapSlRows(res);
  },

  create: async (payload: SlDownPaymentUpsertPayload): Promise<SlDownPaymentRecord> => {
    const res = await requestJson<SlApiResponse<SlDownPaymentRecord> | SlDownPaymentRecord>(
      '/api/sl/sl_down_payment',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create down payment'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create down payment');
    return row;
  },

  update: async (id: number, payload: SlDownPaymentUpsertPayload): Promise<SlDownPaymentRecord> => {
    const res = await requestJson<SlApiResponse<SlDownPaymentRecord> | SlDownPaymentRecord>(
      `/api/sl/sl_down_payment/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update down payment'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update down payment');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/sl_down_payment/${id}`, { method: 'DELETE' }, 'Failed to delete down payment');
  },
};
