import type { WarehouseFormData } from '../types';
import type { BranchItem } from '../../setup-branch/types';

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
    const res = await fetch(`${API_URL}/stock/branches`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch branches');
    return res.json();
  },
};
