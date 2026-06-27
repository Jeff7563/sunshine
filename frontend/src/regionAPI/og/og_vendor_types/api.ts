import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { OgVendorTypesRecord } from './types';

export const ogVendorTypesAPI = {
  list: async (): Promise<OgVendorTypesRecord[]> => {
    const res = await requestJson<ApiResponse<OgVendorTypesRecord[]>>(
      '/api/og-vendor-types',
      { method: 'GET' },
      'Failed to fetch og vendor types'
    );
    return unwrapRows(res);
  },

  create: async (data: { code: string; name: string; is_active?: boolean }): Promise<OgVendorTypesRecord> => {
    const res = await requestJson<ApiResponse<OgVendorTypesRecord>>(
      '/api/og-vendor-types',
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create og vendor type'
    );
    return (res as ApiResponse<OgVendorTypesRecord>).data!;
  },

  update: async (id: number, data: { code: string; name: string; is_active?: boolean }): Promise<OgVendorTypesRecord> => {
    const res = await requestJson<ApiResponse<OgVendorTypesRecord>>(
      `/api/og-vendor-types/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update og vendor type'
    );
    return (res as ApiResponse<OgVendorTypesRecord>).data!;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson(
      `/api/og-vendor-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete og vendor type'
    );
  },
};
