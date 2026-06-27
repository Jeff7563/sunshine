import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../shared';
import type { OgOrgTypesRecord } from './types';

export const ogOrgTypesAPI = {
  list: async (): Promise<OgOrgTypesRecord[]> => {
    const res = await requestJson<ApiResponse<OgOrgTypesRecord[]>>(
      '/api/og-org-types',
      { method: 'GET' },
      'Failed to fetch og org types'
    );
    return unwrapRows(res);
  },

  create: async (data: { code: string; name: string; is_active?: boolean }): Promise<OgOrgTypesRecord> => {
    const res = await requestJson<ApiResponse<OgOrgTypesRecord>>(
      '/api/og-org-types',
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create og org type'
    );
    return (res as ApiResponse<OgOrgTypesRecord>).data!;
  },

  update: async (id: number, data: { code: string; name: string; is_active?: boolean }): Promise<OgOrgTypesRecord> => {
    const res = await requestJson<ApiResponse<OgOrgTypesRecord>>(
      `/api/og-org-types/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update og org type'
    );
    return (res as ApiResponse<OgOrgTypesRecord>).data!;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson(
      `/api/og-org-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete og org type'
    );
  },
};
