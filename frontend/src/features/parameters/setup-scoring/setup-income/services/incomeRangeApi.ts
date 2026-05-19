import type { IncomeRangeFormData, IncomeRangeResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const INCOME_RANGE_ENDPOINT = `${API_URL}/setup-sell/income-ranges`;

export const incomeRangeApi = {
  getAll: async (): Promise<IncomeRangeResult[]> => {
    const res = await fetch(INCOME_RANGE_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch income ranges'));
    return res.json() as Promise<IncomeRangeResult[]>;
  },

  create: async (data: IncomeRangeFormData): Promise<IncomeRangeResult> => {
    const res = await fetch(INCOME_RANGE_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create income range'));
    return res.json() as Promise<IncomeRangeResult>;
  },

  update: async (id: number, data: IncomeRangeFormData): Promise<IncomeRangeResult> => {
    const res = await fetch(`${INCOME_RANGE_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update income range'));
    return res.json() as Promise<IncomeRangeResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${INCOME_RANGE_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete income range'));
  },
};


