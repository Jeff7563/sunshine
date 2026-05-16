import api from '../../../../services/api';
import type { BranchItem, BranchFormData } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const branchApi = {
  getAll: async (): Promise<BranchItem[]> => {
    const res = await api.get<ApiResponse<BackendBranch[]>>('/parameters/branches');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToBranchItem);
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
