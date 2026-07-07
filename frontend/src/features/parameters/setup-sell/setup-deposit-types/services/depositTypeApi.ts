import type { DepositTypeFormData, DepositTypeResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const DEPOSIT_TYPE_ENDPOINT = `${API_URL}/setup-sell/deposit-types`;

export const depositTypeApi = {
  getAll: async (): Promise<DepositTypeResult[]> => {
    const res = await fetch(DEPOSIT_TYPE_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch deposit types'));
    return res.json() as Promise<DepositTypeResult[]>;
  },

  create: async (data: DepositTypeFormData): Promise<DepositTypeResult> => {
    const res = await fetch(DEPOSIT_TYPE_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create deposit type'));
    return res.json() as Promise<DepositTypeResult>;
  },

  update: async (id: number, data: DepositTypeFormData): Promise<DepositTypeResult> => {
    const res = await fetch(`${DEPOSIT_TYPE_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update deposit type'));
    return res.json() as Promise<DepositTypeResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${DEPOSIT_TYPE_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete deposit type'));
  },
};


