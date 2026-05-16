import type { AgeRangeFormData, AgeRangeResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const AGE_RANGE_ENDPOINT = `${API_URL}/setup-sell/age-ranges`;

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

export const ageRangeApi = {
  getAll: async (): Promise<AgeRangeResult[]> => {
    const res = await fetch(AGE_RANGE_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch age ranges'));
    return res.json() as Promise<AgeRangeResult[]>;
  },

  create: async (data: AgeRangeFormData): Promise<AgeRangeResult> => {
    const res = await fetch(AGE_RANGE_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create age range'));
    return res.json() as Promise<AgeRangeResult>;
  },

  update: async (id: number, data: AgeRangeFormData): Promise<AgeRangeResult> => {
    const res = await fetch(`${AGE_RANGE_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update age range'));
    return res.json() as Promise<AgeRangeResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${AGE_RANGE_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete age range'));
  },
};
