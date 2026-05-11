import type { IncomeRangeFormData, IncomeRangeResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const INCOME_RANGE_ENDPOINT = `${API_URL}/setup-sell/income-ranges`;

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const parseError = async (res: Response, fallback: string): Promise<string> => {
  try {
    const body = (await res.json()) as Record<string, unknown>;
    if (typeof body?.error === 'string' && body.error.trim()) return body.error;
  } catch { /* ignore */ }
  return fallback;
};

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
