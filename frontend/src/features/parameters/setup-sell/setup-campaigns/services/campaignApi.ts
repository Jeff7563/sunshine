import type { CampaignFormData, CampaignResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const CAMPAIGN_ENDPOINT = `${API_URL}/setup-sell/campaigns`;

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


