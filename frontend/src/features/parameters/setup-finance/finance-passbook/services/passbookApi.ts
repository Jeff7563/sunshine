import type { DepositAccountFormData } from '../types';
import { API_URL, getHeaders } from '@/regionAPI/og';

export const passbookApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/parameters/deposit-accounts`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch deposit accounts');
    return res.json();
  },
  create: async (data: DepositAccountFormData) => {
    const res = await fetch(`${API_URL}/parameters/deposit-accounts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create deposit account');
    return res.json();
  },
  update: async (id: number, data: DepositAccountFormData) => {
    const res = await fetch(`${API_URL}/parameters/deposit-accounts/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update deposit account');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/parameters/deposit-accounts/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete deposit account');
    return res.json();
  },
};


