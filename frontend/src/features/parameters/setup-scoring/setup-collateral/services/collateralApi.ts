import type { CollateralFormData, CollateralResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const COLLATERAL_ENDPOINT = `${API_URL}/setup-sell/collaterals`;

export const collateralApi = {
  getAll: async (): Promise<CollateralResult[]> => {
    const res = await fetch(COLLATERAL_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch collaterals'));
    return res.json() as Promise<CollateralResult[]>;
  },

  create: async (data: CollateralFormData): Promise<CollateralResult> => {
    const res = await fetch(COLLATERAL_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create collateral'));
    return res.json() as Promise<CollateralResult>;
  },

  update: async (id: number, data: CollateralFormData): Promise<CollateralResult> => {
    const res = await fetch(`${COLLATERAL_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update collateral'));
    return res.json() as Promise<CollateralResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${COLLATERAL_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete collateral'));
  },
};


