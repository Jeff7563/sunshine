import { requestJson } from '../../shared';
import { type StApiResponse, unwrapStRow, unwrapStRows } from '../st_shared';
import type { WarehouseTypeRecord, WarehouseTypeUpsertPayload } from './types';

export const stWarehouseTypesAPI = {
  list: async (): Promise<WarehouseTypeRecord[]> => {
    const res = await requestJson<StApiResponse<WarehouseTypeRecord[]> | WarehouseTypeRecord[]>(
      '/api/st-warehouse-types',
      { method: 'GET' },
      'Failed to fetch warehouse types'
    );
    return unwrapStRows(res);
  },

  create: async (payload: WarehouseTypeUpsertPayload): Promise<WarehouseTypeRecord> => {
    const res = await requestJson<StApiResponse<WarehouseTypeRecord> | WarehouseTypeRecord>(
      '/api/st-warehouse-types',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create warehouse type'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to create warehouse type');
    return row;
  },

  update: async (id: number, payload: WarehouseTypeUpsertPayload): Promise<WarehouseTypeRecord> => {
    const res = await requestJson<StApiResponse<WarehouseTypeRecord> | WarehouseTypeRecord>(
      `/api/st-warehouse-types/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update warehouse type'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to update warehouse type');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/st-warehouse-types/${id}`, { method: 'DELETE' }, 'Failed to delete warehouse type');
  },
};
