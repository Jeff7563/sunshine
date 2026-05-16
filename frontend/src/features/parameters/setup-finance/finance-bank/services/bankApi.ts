import type { BankFormData } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const bankApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/parameters/banks`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch banks');
    return res.json();
  },
  create: async (data: BankFormData) => {
    const res = await fetch(`${API_URL}/parameters/banks`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create bank');
    return res.json();
  },
  update: async (id: number, data: BankFormData) => {
    const res = await fetch(`${API_URL}/parameters/banks/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update bank');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/parameters/banks/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete bank');
    return res.json();
  },
};
