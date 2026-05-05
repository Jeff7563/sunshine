import type { NationalityFormData, NationalityResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const NATIONALITY_ENDPOINT = `${API_URL}/setup-sell/nationalities`;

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

export const nationalityApi = {
  getAll: async (): Promise<NationalityResult[]> => {
    const res = await fetch(NATIONALITY_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch nationalities'));
    return res.json() as Promise<NationalityResult[]>;
  },

  create: async (data: NationalityFormData): Promise<NationalityResult> => {
    const res = await fetch(NATIONALITY_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create nationality'));
    return res.json() as Promise<NationalityResult>;
  },

  update: async (id: number, data: NationalityFormData): Promise<NationalityResult> => {
    const res = await fetch(`${NATIONALITY_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update nationality'));
    return res.json() as Promise<NationalityResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${NATIONALITY_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete nationality'));
  },
};