import type { StockCostFormData, CostVehicleFormData } from '../types';
import { getStoredToken } from '../../../../utils';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const stockCostApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/stock/costs`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch cost items');
    return res.json();
  },
  create: async (data: StockCostFormData & { vehicles: CostVehicleFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/costs`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to create cost item');
    return res.json();
  },
  update: async (id: number, data: StockCostFormData & { vehicles: CostVehicleFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/costs/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to update cost item');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/costs/${id}`, { method: 'DELETE', headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to delete cost item');
    return res.json();
  },
};
