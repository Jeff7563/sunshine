import { requestJson } from '../../shared';
import { type SlApiResponse, type SlLookupItem, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlPriceTypesRecord, SlPriceTypesUpsertPayload } from './types';

export const slPriceTypesAPI = {
  list: async (): Promise<SlPriceTypesRecord[]> => {
    const res = await requestJson<SlApiResponse<SlLookupItem[]> | SlLookupItem[]>(
      '/sl_price_types',
      { method: 'GET' },
      'Failed to fetch price types'
    );
    return unwrapSlRows(res);
  },

  create: async (payload: SlPriceTypesUpsertPayload): Promise<SlPriceTypesRecord> => {
    const res = await requestJson<SlApiResponse<SlLookupItem> | SlLookupItem>(
      '/sl_price_types',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create price type'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create price type');
    return row;
  },

  update: async (id: number, payload: SlPriceTypesUpsertPayload): Promise<SlPriceTypesRecord> => {
    const res = await requestJson<SlApiResponse<SlLookupItem> | SlLookupItem>(
      `/sl_price_types/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update price type'
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update price type');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/sl_price_types/${id}`, { method: 'DELETE' }, 'Failed to delete price type');
  },
};
