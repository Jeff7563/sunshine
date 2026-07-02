import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlDepositTypeFormData, SlDepositTypeRecord } from './types';

const ENDPOINT = '/setup-sell/deposit-types';

export const slDepositTypeAPI = {
  getAll: async (): Promise<SlDepositTypeRecord[]> => {
    const res = await requestJson<SlApiResponse<SlDepositTypeRecord[]> | SlDepositTypeRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch deposit types',
    );
    return unwrapSlRows(res);
  },

  create: async (data: SlDepositTypeFormData): Promise<SlDepositTypeRecord> => {
    const res = await requestJson<SlApiResponse<SlDepositTypeRecord> | SlDepositTypeRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create deposit types',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create deposit types');
    return row;
  },

  update: async (id: number, data: SlDepositTypeFormData): Promise<SlDepositTypeRecord> => {
    const res = await requestJson<SlApiResponse<SlDepositTypeRecord> | SlDepositTypeRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update deposit types',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update deposit types');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete deposit types',
    );
  },
};

export { slDepositTypeAPI as depositTypeApi };
