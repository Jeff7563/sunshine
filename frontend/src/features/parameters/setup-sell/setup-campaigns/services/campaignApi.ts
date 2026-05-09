import type { CampaignFormData, CampaignResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const CAMPAIGN_ENDPOINT = `${API_URL}/setup-sell/campaigns`;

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

export const campaignApi = {
  getAll: async (): Promise<CampaignResult[]> => {
    const res = await fetch(CAMPAIGN_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch campaigns'));
    return res.json() as Promise<CampaignResult[]>;
  },

  create: async (data: CampaignFormData): Promise<CampaignResult> => {
    const res = await fetch(CAMPAIGN_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create campaign'));
    return res.json() as Promise<CampaignResult>;
  },

  update: async (id: number, data: CampaignFormData): Promise<CampaignResult> => {
    const res = await fetch(`${CAMPAIGN_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update campaign'));
    return res.json() as Promise<CampaignResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${CAMPAIGN_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete campaign'));
  },
};
