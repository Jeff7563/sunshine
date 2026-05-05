import type { NationalityFormData, NationalityResult } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';
const NATIONALITY_ENDPOINT = `${API_URL}/setup-sell/nationalities`;

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const nationalityApi = {
  getAll: async (): Promise<NationalityResult[]> => {
    const res = await fetch(NATIONALITY_ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch nationalities');
    return res.json();
  },

  create: async (data: NationalityFormData): Promise<NationalityResult> => {
    const res = await fetch(NATIONALITY_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create nationality');
    return res.json();
  },

  update: async (id: number, data: NationalityFormData): Promise<NationalityResult> => {
    const res = await fetch(`${NATIONALITY_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update nationality');
    return res.json();
  },

  delete: async (id: number) => {
    const res = await fetch(`${NATIONALITY_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete nationality');
    return res.json();
  },
};