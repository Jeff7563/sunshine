import type { MaritalStatusForm, MaritalStatus } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const MARITAL_STATUSES_ENDPOINT = `${API_URL}/setup-sell/marital-statuses`;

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
  } catch {
    /* ignore */
  }
  return fallback;
};

export const maritalStatusesApi = {
  getAll: async (): Promise<MaritalStatus[]> => {
    const res = await fetch(MARITAL_STATUSES_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch marital statuses'));
    return res.json() as Promise<MaritalStatus[]>;
  },

  create: async (data: MaritalStatusForm): Promise<MaritalStatus> => {
    const res = await fetch(MARITAL_STATUSES_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(await parseError(res, 'Failed to create marital status'));
    return res.json() as Promise<MaritalStatus>;
  },

  update: async (id: string, data: MaritalStatusForm): Promise<MaritalStatus> => {
    const res = await fetch(`${MARITAL_STATUSES_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(await parseError(res, 'Failed to update marital status'));
    return res.json() as Promise<MaritalStatus>;
  },

  delete: async (id: string): Promise<void> => {
    const res = await fetch(`${MARITAL_STATUSES_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete marital status'));
  },
};

