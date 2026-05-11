import type { StockReceiveFormData, ReceiveVehicleFormData } from '../types';
import { getStoredToken } from '../../../../utils';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const stockReceiveApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/stock/receives`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch stock receive items');
    return res.json();
  },

  getById: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/receives/${id}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch stock receive item');
    return res.json();
  },

  create: async (data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/receives`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create stock receive item');
    return res.json();
  },

  update: async (id: number, data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/receives/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update stock receive item');
    return res.json();
  },

  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/receives/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete stock receive item');
    return res.json();
  },
};
