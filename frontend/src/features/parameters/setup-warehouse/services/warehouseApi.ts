import type { WarehouseFormData } from '../types';
import type { BranchItem } from '../../setup-branch/types';
import { MOCK_WAREHOUSES, MOCK_BRANCHES } from '@/mocks';

const USE_MOCK_DATA = true;
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 300));

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const warehouseApi = {
  getAll: async () => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return MOCK_WAREHOUSES;
    }
    const res = await fetch(`${API_URL}/stock/warehouses`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch warehouses');
    return res.json();
  },
  create: async (data: WarehouseFormData) => {
    const res = await fetch(`${API_URL}/stock/warehouses`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to create warehouse');
    return res.json();
  },
  update: async (id: number, data: WarehouseFormData) => {
    const res = await fetch(`${API_URL}/stock/warehouses/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to update warehouse');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/warehouses/${id}`, { method: 'DELETE', headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to delete warehouse');
    return res.json();
  },
  getBranches: async (): Promise<BranchItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return MOCK_BRANCHES as any;
    }
    const res = await fetch(`${API_URL}/stock/branches`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch branches');
    return res.json();
  },
};
