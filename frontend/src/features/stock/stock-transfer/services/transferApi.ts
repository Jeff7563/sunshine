import type { StockTransferFormData, TransferVehicleFormData } from '../types';
import { getStoredToken } from '../../../../utils';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const stockTransferApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/stock/transfers`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch transfer items');
    return res.json();
  },
  create: async (data: StockTransferFormData & { vehicles: TransferVehicleFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/transfers`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to create transfer item');
    return res.json();
  },
  update: async (id: number, data: StockTransferFormData & { vehicles: TransferVehicleFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/transfers/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to update transfer item');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/transfers/${id}`, { method: 'DELETE', headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to delete transfer item');
    return res.json();
  },
};
