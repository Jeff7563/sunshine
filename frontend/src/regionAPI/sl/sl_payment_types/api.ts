import { requestJson } from '../../shared';
import { type SlApiResponse, type SlLookupItem, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlPaymentTypesRecord, SlPaymentTypesUpsertPayload } from './types';

export const slPaymentTypesAPI = {
  list: async (): Promise<SlPaymentTypesRecord[]> => {
    const res = await requestJson<SlApiResponse<SlLookupItem[]> | SlLookupItem[]>(
      '/sl_payment_types',
      { method: 'GET' },
      'Failed to fetch payment types'
    );
    return unwrapSlRows(res);
  },

  create: async (payload: SlPaymentTypesUpsertPayload): Promise<SlPaymentTypesRecord> => {
    const res = await requestJson<SlApiResponse<SlLookupItem> | SlLookupItem>(
      '/sl_payment_types',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create payment type'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create payment type');
    return row;
  },

  update: async (id: number, payload: SlPaymentTypesUpsertPayload): Promise<SlPaymentTypesRecord> => {
    const res = await requestJson<SlApiResponse<SlLookupItem> | SlLookupItem>(
      `/sl_payment_types/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update payment type'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update payment type');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/sl_payment_types/${id}`, { method: 'DELETE' }, 'Failed to delete payment type');
  },
};
