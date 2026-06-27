import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { OgVendorPaymentTypesRecord } from './types';

export const ogVendorPaymentTypesAPI = {
  list: async (): Promise<OgVendorPaymentTypesRecord[]> => {
    const res = await requestJson<ApiResponse<OgVendorPaymentTypesRecord[]>>(
      '/api/og-vendor-payment-types',
      { method: 'GET' },
      'Failed to fetch og vendor payment types'
    );
    return unwrapRows(res);
  },

  create: async (data: { code: string; name: string; is_active?: boolean }): Promise<OgVendorPaymentTypesRecord> => {
    const res = await requestJson<ApiResponse<OgVendorPaymentTypesRecord>>(
      '/api/og-vendor-payment-types',
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create og vendor payment type'
    );
    return (res as ApiResponse<OgVendorPaymentTypesRecord>).data!;
  },

  update: async (id: number, data: { code: string; name: string; is_active?: boolean }): Promise<OgVendorPaymentTypesRecord> => {
    const res = await requestJson<ApiResponse<OgVendorPaymentTypesRecord>>(
      `/api/og-vendor-payment-types/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update og vendor payment type'
    );
    return (res as ApiResponse<OgVendorPaymentTypesRecord>).data!;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson(
      `/api/og-vendor-payment-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete og vendor payment type'
    );
  },
};
