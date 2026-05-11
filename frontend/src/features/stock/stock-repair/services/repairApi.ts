import type { StockRepairFormData, RepairLineFormData } from '../types';
import { getStoredToken } from '../../../../utils';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const stockRepairApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/stock/repairs`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch repair items');
    return res.json();
  },
  create: async (data: StockRepairFormData & { repair_items: RepairLineFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/repairs`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to create repair item');
    return res.json();
  },
  update: async (id: number, data: StockRepairFormData & { repair_items: RepairLineFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/repairs/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to update repair item');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/repairs/${id}`, { method: 'DELETE', headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to delete repair item');
    return res.json();
  },
};
