import api from '../../../../../services/api';
import type { CompanySetupFormData, CompanySetupResult } from '../types';

export const companySetupApi = {
  getAll: async (): Promise<CompanySetupResult[]> => {
    const response = await api.get('/og-setup-company');
    return response.data;
  },

  getById: async (id: string): Promise<CompanySetupResult> => {
    const response = await api.get(`/og-setup-company/${id}`);
    return response.data;
  },

  create: async (data: CompanySetupFormData): Promise<CompanySetupResult> => {
    const response = await api.post('/og-setup-company', data);
    return response.data;
  },

  update: async (id: string, data: CompanySetupFormData): Promise<CompanySetupResult> => {
    const response = await api.put(`/og-setup-company/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/og-setup-company/${id}`);
  },
};