import type { ExpenseEntryFormData, ExpenseEntryResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const EXPENSE_ENTRY_ENDPOINT = `${API_URL}/setup-sell/expense-entries`;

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

export const expenseEntryApi = {
  getAll: async (): Promise<ExpenseEntryResult[]> => {
    const res = await fetch(EXPENSE_ENTRY_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch expense entries'));
    return res.json() as Promise<ExpenseEntryResult[]>;
  },

  create: async (data: ExpenseEntryFormData): Promise<ExpenseEntryResult> => {
    const res = await fetch(EXPENSE_ENTRY_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create expense entry'));
    return res.json() as Promise<ExpenseEntryResult>;
  },

  update: async (id: number, data: ExpenseEntryFormData): Promise<ExpenseEntryResult> => {
    const res = await fetch(`${EXPENSE_ENTRY_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update expense entry'));
    return res.json() as Promise<ExpenseEntryResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${EXPENSE_ENTRY_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete expense entry'));
  },
};
