import type { VendorCompany, VendorCompanyFormData } from '../types';
import { VENDOR_COMPANY_MOCK_DATA } from '../mocks/vendorCompany.mock';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// Keep imported mock data available for local development fallback when needed.
void VENDOR_COMPANY_MOCK_DATA;

export const vendorCompanyApi = {
  getAll: async (): Promise<VendorCompany[]> => {
    const res = await fetch(`${API_URL}/company/vendors`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch vendors');
    return res.json();
  },

  create: async (payload: VendorCompanyFormData): Promise<VendorCompany> => {
    const res = await fetch(`${API_URL}/company/vendors`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create vendor');
    return res.json();
  },

  update: async (id: number, payload: VendorCompanyFormData): Promise<VendorCompany> => {
    const res = await fetch(`${API_URL}/company/vendors/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update vendor');
    return res.json();
  },

  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/company/vendors/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete vendor');
    return res.json();
  },
};