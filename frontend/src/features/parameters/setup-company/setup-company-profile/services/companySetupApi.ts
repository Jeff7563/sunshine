import api from '../../../../../services/api';
import type { CompanySetupFormData, CompanySetupResult } from '../types';
import api from '../../../../../services/api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendCompanySetup {
  OgSetupCompanyId?: number;
  OgLicenseKey?: string;
  OgCompanyName?: string;
  OgAddressLine?: string;
  OgPhoneNumber?: string;
  OgTaxId?: string;
  OgEmail?: string;
}

const mapToCompanySetupResult = (item: BackendCompanySetup): CompanySetupResult => ({
  id: item.OgSetupCompanyId,
  license_key: item.OgLicenseKey ?? '',
  company_name: item.OgCompanyName ?? '',
  address_line: item.OgAddressLine ?? '',
  phone_number: item.OgPhoneNumber ?? '',
  tax_id: item.OgTaxId ?? '',
  email: item.OgEmail ?? '',
});

const mapToBackendPayload = (data: CompanySetupFormData) => ({
  og_license_key: data.license_key,
  og_company_name: data.company_name,
  og_address_line: data.address_line || '',
  og_phone_number: data.phone_number,
  og_tax_id: data.tax_id || '',
  og_email: data.email,
});

export const companySetupApi = {
  getCompanySetup: async (): Promise<CompanySetupResult[]> => {
    const res = await api.get<ApiResponse<BackendCompanySetup[]>>('/og-setup-company');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToCompanySetupResult);
  },

  createCompanySetup: async (data: CompanySetupFormData): Promise<CompanySetupResult> => {
    const res = await api.post<ApiResponse<BackendCompanySetup>>('/og-setup-company', mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create company setup');
    return mapToCompanySetupResult(row);
  },

  updateCompanySetup: async (id: number, data: CompanySetupFormData): Promise<CompanySetupResult> => {
    const res = await api.put<ApiResponse<BackendCompanySetup>>(`/og-setup-company/${id}`, mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update company setup');
    return mapToCompanySetupResult(row);
  },

  deleteCompanySetup: async (id: number): Promise<void> => {
    await api.delete(`/og-setup-company/${id}`);
  },
};
