import type { OtherWorkFormData, OtherWorkResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const OTHER_WORK_ENDPOINT = `${API_URL}/setup-sell/other-work`;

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

export const otherWorkApi = {
  getAll: async (): Promise<OtherWorkResult[]> => {
    const res = await fetch(OTHER_WORK_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch other work items'));
    return res.json() as Promise<OtherWorkResult[]>;
  },

  create: async (data: OtherWorkFormData): Promise<OtherWorkResult> => {
    const res = await fetch(OTHER_WORK_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create other work item'));
    return res.json() as Promise<OtherWorkResult>;
  },

  update: async (id: number, data: OtherWorkFormData): Promise<OtherWorkResult> => {
    const res = await fetch(`${OTHER_WORK_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update other work item'));
    return res.json() as Promise<OtherWorkResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${OTHER_WORK_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete other work item'));
  },
};
