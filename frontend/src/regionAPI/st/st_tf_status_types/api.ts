import { requestJson } from '../../shared';
import { type StApiResponse, unwrapStRow, unwrapStRows } from '../st_shared';
import type { StTfStatusTypesRecord, StTfStatusTypesUpsertPayload } from './types';

export const stTfStatusTypesAPI = {
  list: async (): Promise<StTfStatusTypesRecord[]> => {
    const res = await requestJson<StApiResponse<StTfStatusTypesRecord[]> | StTfStatusTypesRecord[]>(
      '/api/st-tf-status-types',
      { method: 'GET' },
      'Failed to fetch transfer status types'
    );
    return unwrapStRows(res);
  },

  create: async (payload: StTfStatusTypesUpsertPayload): Promise<StTfStatusTypesRecord> => {
    const res = await requestJson<StApiResponse<StTfStatusTypesRecord> | StTfStatusTypesRecord>(
      '/api/st-tf-status-types',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create transfer status type'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to create transfer status type');
    return row;
  },

  update: async (id: number, payload: StTfStatusTypesUpsertPayload): Promise<StTfStatusTypesRecord> => {
    const res = await requestJson<StApiResponse<StTfStatusTypesRecord> | StTfStatusTypesRecord>(
      `/api/st-tf-status-types/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update transfer status type'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to update transfer status type');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/st-tf-status-types/${id}`, { method: 'DELETE' }, 'Failed to delete transfer status type');
  },
};
