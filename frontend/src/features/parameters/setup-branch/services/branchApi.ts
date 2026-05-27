import type { BranchFormData } from '../types';
import { getStoredToken } from '../../../../utils';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const branchApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/stock/branches`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch branches');
    return res.json();
  },
  create: async (data: BranchFormData) => {
    const res = await fetch(`${API_URL}/stock/branches`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to create branch');
    return res.json();
  },
  update: async (id: number, data: BranchFormData) => {
    const res = await fetch(`${API_URL}/stock/branches/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to update branch');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/branches/${id}`, { method: 'DELETE', headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to delete branch');
    return res.json();
  },
};
