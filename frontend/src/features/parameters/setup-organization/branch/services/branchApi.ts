import api from '@/regionAPI/http';
import type { BranchItem, BranchFormData } from '../types';
import { MOCK_BRANCHES } from '@/mocks';

const USE_UI_DATA = true; // Temporary hardcode for dev, or use env
const uiDelay = () => new Promise(resolve => setTimeout(resolve, 300));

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
    if (USE_UI_DATA) {
      await uiDelay();
      return MOCK_BRANCHES as any;
    }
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

