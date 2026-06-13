import { requestJson } from '../../shared';
import { type StApiResponse, unwrapStRow, unwrapStRows } from '../st_shared';
import type { StStockMovementRecord, StStockMovementUpsertPayload } from './types';

export const stStockMovementAPI = {
  list: async (): Promise<StStockMovementRecord[]> => {
    const res = await requestJson<StApiResponse<StStockMovementRecord[]> | StStockMovementRecord[]>(
      '/st_stock_movement',
      { method: 'GET' },
      'Failed to fetch stock movements'
    );
    return unwrapStRows(res);
  },

  create: async (payload: StStockMovementUpsertPayload): Promise<StStockMovementRecord> => {
    const res = await requestJson<StApiResponse<StStockMovementRecord> | StStockMovementRecord>(
      '/st_stock_movement',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create stock movement'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to create stock movement');
    return row;
  },

  update: async (id: number, payload: StStockMovementUpsertPayload): Promise<StStockMovementRecord> => {
    const res = await requestJson<StApiResponse<StStockMovementRecord> | StStockMovementRecord>(
      `/st_stock_movement/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update stock movement'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to update stock movement');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/st_stock_movement/${id}`, { method: 'DELETE' }, 'Failed to delete stock movement');
  },
};
