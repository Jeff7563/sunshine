import { requestJson } from '../shared';
import { unwrapRows, unwrapRow, type ApiResponse } from './shared';

export interface OgMainCompany {
  company_os_id: number;
  company_name: string;
  address_line: string;
  phone_number: string;
  tax_id: string;
  email: string;
  license_key: string;
}

export interface OgMainCompanyUpsertRequest {
  company_name: string;
  address_line?: string;
  phone_number: string;
  tax_id?: string;
  email: string;
  license_key?: string;
}

export const ogAPI = {
  listCompanies: async (): Promise<OgMainCompany[]> => {
    const res = await requestJson<ApiResponse<OgMainCompany[]> | OgMainCompany[]>('/api/og_main_company', { method: 'GET' }, 'Failed to fetch companies');
    return unwrapRows(res);
  },
  
  createCompany: async (payload: OgMainCompanyUpsertRequest): Promise<OgMainCompany> => {
    const res = await requestJson<ApiResponse<OgMainCompany> | OgMainCompany>('/api/og_main_company', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create company');
    return unwrapRow(res) as OgMainCompany;
  },
  
  updateCompany: async (id: number, payload: OgMainCompanyUpsertRequest): Promise<OgMainCompany> => {
    const res = await requestJson<ApiResponse<OgMainCompany> | OgMainCompany>(`/api/og_main_company/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, 'Failed to update company');
    return unwrapRow(res) as OgMainCompany;
  },
  
  deleteCompany: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/og_main_company/${id}`, { method: 'DELETE' }, 'Failed to delete company');
  }
};
