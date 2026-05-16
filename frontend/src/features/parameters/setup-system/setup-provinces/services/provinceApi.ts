import type { ProvinceFormData } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const provinceApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/parameters/provinces`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch provinces');
    return res.json();
  },
  create: async (data: ProvinceFormData) => {
    const res = await fetch(`${API_URL}/parameters/provinces`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create province');
    return res.json();
  },
  update: async (id: number, data: ProvinceFormData) => {
    const res = await fetch(`${API_URL}/parameters/provinces/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update province');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/parameters/provinces/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete province');
    return res.json();
  },
};