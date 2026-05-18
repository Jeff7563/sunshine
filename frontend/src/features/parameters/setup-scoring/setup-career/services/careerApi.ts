import type { CareerFormData, CareerResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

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

export const careerApi = {
  getAll: async (): Promise<CareerResult[]> => {
    const res = await fetch(`${API_URL}/setup-sell/careers`, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch careers'));
    return res.json() as Promise<CareerResult[]>;
  },

  create: async (data: CareerFormData): Promise<CareerResult> => {
    const res = await fetch(`${API_URL}/setup-sell/careers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create career'));
    return res.json() as Promise<CareerResult>;
  },

  update: async (id: number, data: CareerFormData): Promise<CareerResult> => {
    const res = await fetch(`${API_URL}/setup-sell/careers/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update career'));
    return res.json() as Promise<CareerResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${API_URL}/setup-sell/careers/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete career'));
  },
};
