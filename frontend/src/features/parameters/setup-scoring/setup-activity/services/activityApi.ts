import type { ActivityFormData, ActivityResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const ACTIVITY_ENDPOINT = `${API_URL}/setup-sell/activities`;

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

export const activityApi = {
  getAll: async (): Promise<ActivityResult[]> => {
    const res = await fetch(ACTIVITY_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch activities'));
    return res.json() as Promise<ActivityResult[]>;
  },

  create: async (data: ActivityFormData): Promise<ActivityResult> => {
    const res = await fetch(ACTIVITY_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create activity'));
    return res.json() as Promise<ActivityResult>;
  },

  update: async (id: number, data: ActivityFormData): Promise<ActivityResult> => {
    const res = await fetch(`${ACTIVITY_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update activity'));
    return res.json() as Promise<ActivityResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${ACTIVITY_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete activity'));
  },
};
