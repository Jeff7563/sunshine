import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlCollectionZoneFormData, SlCollectionZoneRecord } from './types';

const ENDPOINT = '/setup-sell/collection-zones';

export const slCollectionZoneAPI = {
  getAll: async (): Promise<SlCollectionZoneRecord[]> => {
    const res = await requestJson<SlApiResponse<SlCollectionZoneRecord[]> | SlCollectionZoneRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch collection zones',
    );
    return unwrapSlRows(res);
  },

  create: async (data: SlCollectionZoneFormData): Promise<SlCollectionZoneRecord> => {
    const res = await requestJson<SlApiResponse<SlCollectionZoneRecord> | SlCollectionZoneRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create collection zones',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create collection zones');
    return row;
  },

  update: async (id: number, data: SlCollectionZoneFormData): Promise<SlCollectionZoneRecord> => {
    const res = await requestJson<SlApiResponse<SlCollectionZoneRecord> | SlCollectionZoneRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update collection zones',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update collection zones');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete collection zones',
    );
  },
};

export { slCollectionZoneAPI as collectionZoneApi };
