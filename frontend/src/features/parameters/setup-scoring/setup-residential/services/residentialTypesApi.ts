import type { ResidentialTypeFormData, ResidentialTypeResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';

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

