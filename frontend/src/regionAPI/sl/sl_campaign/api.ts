import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlCampaignFormData, SlCampaignRecord } from './types';

const ENDPOINT = '/setup-sell/campaigns';

export const slCampaignAPI = {
  getAll: async (): Promise<SlCampaignRecord[]> => {
    const res = await requestJson<SlApiResponse<SlCampaignRecord[]> | SlCampaignRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch campaigns',
    );
    return unwrapSlRows(res);
  },

  create: async (data: SlCampaignFormData): Promise<SlCampaignRecord> => {
    const res = await requestJson<SlApiResponse<SlCampaignRecord> | SlCampaignRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create campaigns',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create campaigns');
    return row;
  },

  update: async (id: number, data: SlCampaignFormData): Promise<SlCampaignRecord> => {
    const res = await requestJson<SlApiResponse<SlCampaignRecord> | SlCampaignRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update campaigns',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update campaigns');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete campaigns',
    );
  },
};

export { slCampaignAPI as campaignApi };
