import type { ExpenseEntryFormData, ExpenseEntryResult } from '../types';
import { API_URL, getHeaders, throwIfNotOk } from '@/regionAPI/pd';
const EXPENSE_ENTRY_ENDPOINT = `${API_URL}/setup-sell/expense-entries`;

export const expenseEntryApi = {
  getAll: async (): Promise<ExpenseEntryResult[]> => {
    const res = await fetch(EXPENSE_ENTRY_ENDPOINT, { headers: getHeaders() });
    await throwIfNotOk(res, res.url, 'Failed to fetch expense entries');
    return res.json() as Promise<ExpenseEntryResult[]>;
  },

  create: async (data: ExpenseEntryFormData): Promise<ExpenseEntryResult> => {
    const res = await fetch(EXPENSE_ENTRY_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to create expense entry');
    return res.json() as Promise<ExpenseEntryResult>;
  },

  update: async (id: number, data: ExpenseEntryFormData): Promise<ExpenseEntryResult> => {
    const res = await fetch(`${EXPENSE_ENTRY_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to update expense entry');
    return res.json() as Promise<ExpenseEntryResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${EXPENSE_ENTRY_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await throwIfNotOk(res, res.url, 'Failed to delete expense entry');
  },
};


