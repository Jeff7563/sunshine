import type { RejectionReasonFormData, RejectionReasonResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const REJECTION_REASON_ENDPOINT = `${API_URL}/setup/rejection-reasons`;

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

export const rejectionReasonApi = {
  getAll: async (): Promise<RejectionReasonResult[]> => {
    const res = await fetch(REJECTION_REASON_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch rejection reasons'));
    return res.json() as Promise<RejectionReasonResult[]>;
  },

  create: async (data: RejectionReasonFormData): Promise<RejectionReasonResult> => {
    const res = await fetch(REJECTION_REASON_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create rejection reason'));
    return res.json() as Promise<RejectionReasonResult>;
  },

  update: async (id: number, data: RejectionReasonFormData): Promise<RejectionReasonResult> => {
    const res = await fetch(`${REJECTION_REASON_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update rejection reason'));
    return res.json() as Promise<RejectionReasonResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${REJECTION_REASON_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete rejection reason'));
  },
};
