import { requestJson } from '../../shared';
import { type StApiResponse, unwrapStRow, unwrapStRows } from '../st_shared';
import type { StSetWarehouseRecord, StSetWarehouseUpsertPayload } from './types';

export const stSetWarehousesAPI = {
  list: async (): Promise<StSetWarehouseRecord[]> => {
    const res = await requestJson<StApiResponse<StSetWarehouseRecord[]> | StSetWarehouseRecord[]>(
      '/st_set_warehouses',
      { method: 'GET' },
      'Failed to fetch set warehouses'
    );
    return unwrapStRows(res);
  },

  create: async (payload: StSetWarehouseUpsertPayload): Promise<StSetWarehouseRecord> => {
    const res = await requestJson<StApiResponse<StSetWarehouseRecord> | StSetWarehouseRecord>(
      '/st_set_warehouses',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create set warehouse'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to create set warehouse');
    return row;
  },

  update: async (id: number, payload: StSetWarehouseUpsertPayload): Promise<StSetWarehouseRecord> => {
    const res = await requestJson<StApiResponse<StSetWarehouseRecord> | StSetWarehouseRecord>(
      `/st_set_warehouses/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update set warehouse'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to update set warehouse');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/st_set_warehouses/${id}`, { method: 'DELETE' }, 'Failed to delete set warehouse');
  },
};
