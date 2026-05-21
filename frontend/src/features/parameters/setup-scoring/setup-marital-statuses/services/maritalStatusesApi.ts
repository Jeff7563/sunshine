import type { MaritalStatusForm, MaritalStatus } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const MARITAL_STATUSES_ENDPOINT = `${API_URL}/setup-sell/marital-statuses`;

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



