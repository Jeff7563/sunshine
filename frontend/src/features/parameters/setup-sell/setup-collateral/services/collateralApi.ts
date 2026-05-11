import type { CollateralFormData, CollateralResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const COLLATERAL_ENDPOINT = `${API_URL}/setup-sell/collaterals`;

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

export const collateralApi = {
  getAll: async (): Promise<CollateralResult[]> => {
    const res = await fetch(COLLATERAL_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch collaterals'));
    return res.json() as Promise<CollateralResult[]>;
  },

  create: async (data: CollateralFormData): Promise<CollateralResult> => {
    const res = await fetch(COLLATERAL_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create collateral'));
    return res.json() as Promise<CollateralResult>;
  },

  update: async (id: number, data: CollateralFormData): Promise<CollateralResult> => {
    const res = await fetch(`${COLLATERAL_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update collateral'));
    return res.json() as Promise<CollateralResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${COLLATERAL_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete collateral'));
  },
};
