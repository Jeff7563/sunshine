import type { CompanySetupResult } from '../hooks/useCompanySetup';

let mockCompanyData: CompanySetupResult = {
  companyId: 1,
  licenseKey: 'SUNSHINE-2024-XXXX-XXXX',
  companyName: 'บริษัท ซันไชน์ มอเตอร์ จำกัด',
  addressLine: '123/45 ถนนพหลโยธิน แขวงจตุจักร เขตจตุจักร กรุงเทพมหานคร 10900',
  phoneNumber: '02-123-4567',
  taxId: '0105567012345',
  email: 'info@sunshine-motor.co.th',
};

export const companySetupApi = {
  getCompanySetup: async (): Promise<CompanySetupResult> => {
    // TODO: Replace with actual API call
    // return apiClient.get('/company-setup');
    return new Promise((resolve) => setTimeout(() => resolve(mockCompanyData), 400));
  },
  updateCompanySetup: async (
    payload: Omit<CompanySetupResult, 'companyId'>
  ): Promise<CompanySetupResult> => {
    mockCompanyData = {
      ...mockCompanyData,
      ...payload,
    };

    return new Promise((resolve) => setTimeout(() => resolve(mockCompanyData), 400));
  },
};