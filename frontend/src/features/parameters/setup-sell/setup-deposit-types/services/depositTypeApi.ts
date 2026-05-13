import type { DepositTypeFormData, DepositTypeResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const DEPOSIT_TYPE_ENDPOINT = `${API_URL}/setup-sell/deposit-types`;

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

export const depositTypeApi = {
  getAll: async (): Promise<DepositTypeResult[]> => {
    const res = await fetch(DEPOSIT_TYPE_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch deposit types'));
    return res.json() as Promise<DepositTypeResult[]>;
  },

  create: async (data: DepositTypeFormData): Promise<DepositTypeResult> => {
    const res = await fetch(DEPOSIT_TYPE_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create deposit type'));
    return res.json() as Promise<DepositTypeResult>;
  },

  update: async (id: number, data: DepositTypeFormData): Promise<DepositTypeResult> => {
    const res = await fetch(`${DEPOSIT_TYPE_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update deposit type'));
    return res.json() as Promise<DepositTypeResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${DEPOSIT_TYPE_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete deposit type'));
  },
};
