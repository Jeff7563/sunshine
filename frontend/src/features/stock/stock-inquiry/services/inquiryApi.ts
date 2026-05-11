import { getStoredToken } from '../../../../utils';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const stockInquiryApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/stock/items`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch stock items');
    return res.json();
  },
  getById: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/items/${id}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch stock item');
    return res.json();
  },
};
