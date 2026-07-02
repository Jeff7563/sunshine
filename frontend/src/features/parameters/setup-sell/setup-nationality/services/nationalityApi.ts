import type { NationalityFormData, NationalityResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const NATIONALITY_ENDPOINT = `${API_URL}/setup-sell/nationalities`;

export const nationalityApi = {
  getAll: async (): Promise<NationalityResult[]> => {
    const res = await fetch(NATIONALITY_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch nationalities'));
    return res.json() as Promise<NationalityResult[]>;
  },

  create: async (data: NationalityFormData): Promise<NationalityResult> => {
    const res = await fetch(NATIONALITY_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create nationality'));
    return res.json() as Promise<NationalityResult>;
  },

  update: async (id: number, data: NationalityFormData): Promise<NationalityResult> => {
    const res = await fetch(`${NATIONALITY_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update nationality'));
    return res.json() as Promise<NationalityResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${NATIONALITY_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete nationality'));
  },
};

