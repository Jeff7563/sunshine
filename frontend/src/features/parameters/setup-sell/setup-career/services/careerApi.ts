import type { CareerFormData, CareerResult } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const careerApi = {
  getAll: async (): Promise<CareerResult[]> => {
    const res = await fetch(`${API_URL}/setup-sell/careers`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch careers');
    return res.json();
  },

  create: async (data: CareerFormData): Promise<CareerResult> => {
    const res = await fetch(`${API_URL}/setup-sell/careers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create career');
    return res.json();
  },

  update: async (id: number, data: CareerFormData): Promise<CareerResult> => {
    const res = await fetch(`${API_URL}/setup-sell/careers/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update career');
    return res.json();
  },

  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/setup-sell/careers/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete career');
    return res.json();
  },
};
