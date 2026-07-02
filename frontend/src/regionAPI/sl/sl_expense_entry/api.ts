import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlExpenseEntryFormData, SlExpenseEntryRecord } from './types';

const ENDPOINT = '/setup-sell/expense-entries';

export const slExpenseEntryAPI = {
  getAll: async (): Promise<SlExpenseEntryRecord[]> => {
    const res = await requestJson<SlApiResponse<SlExpenseEntryRecord[]> | SlExpenseEntryRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch expense entries',
    );
    return unwrapSlRows(res);
  },

  create: async (data: SlExpenseEntryFormData): Promise<SlExpenseEntryRecord> => {
    const res = await requestJson<SlApiResponse<SlExpenseEntryRecord> | SlExpenseEntryRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create expense entries',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create expense entries');
    return row;
  },

  update: async (id: number, data: SlExpenseEntryFormData): Promise<SlExpenseEntryRecord> => {
    const res = await requestJson<SlApiResponse<SlExpenseEntryRecord> | SlExpenseEntryRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update expense entries',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update expense entries');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete expense entries',
    );
  },
};

export { slExpenseEntryAPI as expenseEntryApi };
