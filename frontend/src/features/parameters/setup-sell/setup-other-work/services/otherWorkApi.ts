import type { OtherWorkFormData, OtherWorkResult } from '../types';
import { API_URL, getHeaders, throwIfNotOk } from '@/regionAPI/pd';
const OTHER_WORK_ENDPOINT = `${API_URL}/setup-sell/other-work`;

export const otherWorkApi = {
  getAll: async (): Promise<OtherWorkResult[]> => {
    const res = await fetch(OTHER_WORK_ENDPOINT, { headers: getHeaders() });
    await throwIfNotOk(res, res.url, 'Failed to fetch other work items');
    return res.json() as Promise<OtherWorkResult[]>;
  },

  create: async (data: OtherWorkFormData): Promise<OtherWorkResult> => {
    const res = await fetch(OTHER_WORK_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to create other work item');
    return res.json() as Promise<OtherWorkResult>;
  },

  update: async (id: number, data: OtherWorkFormData): Promise<OtherWorkResult> => {
    const res = await fetch(`${OTHER_WORK_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to update other work item');
    return res.json() as Promise<OtherWorkResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${OTHER_WORK_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await throwIfNotOk(res, res.url, 'Failed to delete other work item');
  },
};


