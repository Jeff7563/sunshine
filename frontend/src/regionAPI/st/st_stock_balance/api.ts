import { requestJson } from '../../shared';
import { type StApiResponse, unwrapStRow, unwrapStRows } from '../st_shared';
import type { StStockBalanceRecord, StStockBalanceUpsertPayload } from './types';

export const stStockBalanceAPI = {
  list: async (): Promise<StStockBalanceRecord[]> => {
    const res = await requestJson<StApiResponse<StStockBalanceRecord[]> | StStockBalanceRecord[]>(
      '/st_stock_balance',
      { method: 'GET' },
      'Failed to fetch stock balances'
    );
    return unwrapStRows(res);
  },

  create: async (payload: StStockBalanceUpsertPayload): Promise<StStockBalanceRecord> => {
    const res = await requestJson<StApiResponse<StStockBalanceRecord> | StStockBalanceRecord>(
      '/st_stock_balance',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create stock balance'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to create stock balance');
    return row;
  },

  update: async (id: number, payload: StStockBalanceUpsertPayload): Promise<StStockBalanceRecord> => {
    const res = await requestJson<StApiResponse<StStockBalanceRecord> | StStockBalanceRecord>(
      `/st_stock_balance/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update stock balance'
    );
    const row = unwrapStRow(res);
    if (!row) throw new Error('Failed to update stock balance');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/st_stock_balance/${id}`, { method: 'DELETE' }, 'Failed to delete stock balance');
  },
};
