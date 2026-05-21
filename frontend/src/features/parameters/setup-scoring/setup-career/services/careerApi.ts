import type { CareerFormData, CareerResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';

export const careerApi = {
  getAll: async (): Promise<CareerResult[]> => {
    const res = await fetch(`${API_URL}/setup-sell/careers`, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch careers'));
    return res.json() as Promise<CareerResult[]>;
  },

  create: async (data: CareerFormData): Promise<CareerResult> => {
    const res = await fetch(`${API_URL}/setup-sell/careers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create career'));
    return res.json() as Promise<CareerResult>;
  },

  update: async (id: number, data: CareerFormData): Promise<CareerResult> => {
    const res = await fetch(`${API_URL}/setup-sell/careers/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update career'));
    return res.json() as Promise<CareerResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${API_URL}/setup-sell/careers/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete career'));
  },
};


