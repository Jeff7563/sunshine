import type { CompanySetupFormData, CompanySetupResult } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const companySetupApi = {
  getCompanySetup: async (): Promise<CompanySetupResult> => {
    const res = await fetch(`${API_URL}/company-setup`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch company setup');
    return res.json();
  },
  createCompanySetup: async (data: CompanySetupFormData): Promise<CompanySetupResult> => {
    const res = await fetch(`${API_URL}/company-setup`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create company setup');
    return res.json();
  },
  updateCompanySetup: async (licenseKey: string, data: CompanySetupFormData): Promise<CompanySetupResult> => {
    const res = await fetch(`${API_URL}/company-setup/${licenseKey}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update company setup');
    return res.json();
  },
  deleteCompanySetup: async (licenseKey: string): Promise<CompanySetupResult> => {
    const res = await fetch(`${API_URL}/company-setup/${licenseKey}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete company setup');
    return res.json();
  },
};