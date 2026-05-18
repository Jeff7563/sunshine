import type { ResidentialTypeFormData, ResidentialTypeResult } from '../types';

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

export const residentialTypesApi = {
  getAll: async (): Promise<ResidentialTypeResult[]> => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types`, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch residential types'));
    return res.json() as Promise<ResidentialTypeResult[]>;
  },

  create: async (data: ResidentialTypeFormData): Promise<ResidentialTypeResult> => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create residential type'));
    return res.json() as Promise<ResidentialTypeResult>;
  },

  update: async (residentialTypeCode: string, data: ResidentialTypeFormData): Promise<ResidentialTypeResult> => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types/${residentialTypeCode}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update residential type'));
    return res.json() as Promise<ResidentialTypeResult>;
  },

  delete: async (residentialTypeCode: string): Promise<void> => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types/${residentialTypeCode}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete residential type'));
  },
};