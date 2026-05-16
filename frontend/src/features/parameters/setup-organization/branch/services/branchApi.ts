import type { BranchFormData } from '../types';
import api from '../../../../../services/api';
import type { BranchItem, BranchFormData } from '../types';
import { MOCK_BRANCHES } from '@/mocks';

const USE_MOCK_DATA = true; // Temporary hardcode for dev, or use env
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 300));

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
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
  getAll: async (): Promise<BranchItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return MOCK_BRANCHES as any;
    }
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
