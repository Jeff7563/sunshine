import { requestJson } from '../../shared';
import { type StApiResponse, unwrapStRow, unwrapStRows } from '../st_shared';
import type { MasterStRecord, MasterStUpsertPayload } from './types';

export const masterStAPI = {
  list: async (): Promise<MasterStRecord[]> => {
    const res = await requestJson<StApiResponse<MasterStRecord[]> | MasterStRecord[]>(
      '/master_st',
      { method: 'GET' },
      'Failed to fetch master st'
    );
    return unwrapStRows(res);
  },

  create: async (payload: MasterStUpsertPayload): Promise<MasterStRecord> => {
    const res = await requestJson<StApiResponse<MasterStRecord> | MasterStRecord>(
      '/master_st',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create master st'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to create master st');
    return row;
  },

  update: async (id: number, payload: MasterStUpsertPayload): Promise<MasterStRecord> => {
    const res = await requestJson<StApiResponse<MasterStRecord> | MasterStRecord>(
      `/master_st/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update master st'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to update master st');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/master_st/${id}`, { method: 'DELETE' }, 'Failed to delete master st');
  },
};
