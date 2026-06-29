import { requestJson } from '../../shared';
import { type StApiResponse, unwrapStRow, unwrapStRows } from '../st_shared';
import type { StWarehouseRecord, StWarehouseUpsertPayload } from './types';

export const stWarehousesAPI = {
  list: async (): Promise<StWarehouseRecord[]> => {
    const res = await requestJson<StApiResponse<StWarehouseRecord[]> | StWarehouseRecord[]>(
      '/api/st-warehouses',
      { method: 'GET' },
      'Failed to fetch warehouses'
    );
    return unwrapStRows(res);
  },

  create: async (payload: StWarehouseUpsertPayload): Promise<StWarehouseRecord> => {
    const res = await requestJson<StApiResponse<StWarehouseRecord> | StWarehouseRecord>(
      '/api/st-warehouses',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create warehouse'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to create warehouse');
    return row;
  },

  update: async (id: number, payload: StWarehouseUpsertPayload): Promise<StWarehouseRecord> => {
    const res = await requestJson<StApiResponse<StWarehouseRecord> | StWarehouseRecord>(
      `/api/st-warehouses/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update warehouse'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to update warehouse');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/st-warehouses/${id}`, { method: 'DELETE' }, 'Failed to delete warehouse');
  },
};
