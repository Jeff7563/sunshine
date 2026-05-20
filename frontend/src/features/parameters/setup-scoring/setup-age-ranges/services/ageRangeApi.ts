import type { AgeRangeFormData, AgeRangeResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const AGE_RANGE_ENDPOINT = `${API_URL}/setup-sell/age-ranges`;

export const ageRangeApi = {
  getAll: async (): Promise<AgeRangeResult[]> => {
    const res = await fetch(AGE_RANGE_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch age ranges'));
    return res.json() as Promise<AgeRangeResult[]>;
  },

  create: async (data: AgeRangeFormData): Promise<AgeRangeResult> => {
    const res = await fetch(AGE_RANGE_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create age range'));
    return res.json() as Promise<AgeRangeResult>;
  },

  update: async (id: number, data: AgeRangeFormData): Promise<AgeRangeResult> => {
    const res = await fetch(`${AGE_RANGE_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update age range'));
    return res.json() as Promise<AgeRangeResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${AGE_RANGE_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete age range'));
  },
};


