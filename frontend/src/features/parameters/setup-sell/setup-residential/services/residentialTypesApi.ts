import type { ResidentialTypeFormData, ResidentialTypeResult } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const residentialTypesApi = {
  getAll: async (): Promise<ResidentialTypeResult[]> => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch residential types');
    return res.json();
  },

  create: async (data: ResidentialTypeFormData): Promise<ResidentialTypeResult> => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create residential type');
    return res.json();
  },

  update: async (
    residentialTypeCode: string,
    data: ResidentialTypeFormData
  ): Promise<ResidentialTypeResult> => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types/${residentialTypeCode}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update residential type');
    return res.json();
  },

  delete: async (residentialTypeCode: string) => {
    const res = await fetch(`${API_URL}/setup-sell/residential-types/${residentialTypeCode}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete residential type');
    return res.json();
  },
};