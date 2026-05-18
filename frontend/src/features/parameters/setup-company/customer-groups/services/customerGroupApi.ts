import type { CustomerGroupFormData, CustomerGroupResult } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');
const CUSTOMER_GROUP_ENDPOINT = `${API_URL}/setup-company/customer-groups`;

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const parseError = async (res: Response, fallback: string): Promise<string> => {
  try {
    const body = (await res.json()) as Record<string, unknown>;
    if (typeof body?.error === 'string' && body.error.trim()) return body.error;
  } catch { /* ignore */ }
  return fallback;
};

export const customerGroupApi = {
  getAll: async (): Promise<CustomerGroupResult[]> => {
    const res = await fetch(CUSTOMER_GROUP_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch customer groups'));
    return res.json() as Promise<CustomerGroupResult[]>;
  },

  create: async (data: CustomerGroupFormData): Promise<CustomerGroupResult> => {
    const res = await fetch(CUSTOMER_GROUP_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create customer group'));
    return res.json() as Promise<CustomerGroupResult>;
  },

  update: async (id: number, data: CustomerGroupFormData): Promise<CustomerGroupResult> => {
    const res = await fetch(`${CUSTOMER_GROUP_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update customer group'));
    return res.json() as Promise<CustomerGroupResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${CUSTOMER_GROUP_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete customer group'));
  },
};