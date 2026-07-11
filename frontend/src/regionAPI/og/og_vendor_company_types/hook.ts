import { useQuery } from '@tanstack/react-query';
import { requestJson } from '../../shared';
import type { OgVendorCompanyTypesRecord } from './types';

interface ApiResponse<T> {
  data?: T;
  status?: string;
}

export const useOgVendorCompanyTypes = () => {
  const query = useQuery({
    queryKey: ['ogVendorCompanyTypes'],
    queryFn: async () => {
      const res = await requestJson<ApiResponse<OgVendorCompanyTypesRecord[]> | OgVendorCompanyTypesRecord[]>(
        '/api/og-vendor-company-types',
        { method: 'GET' },
        'Failed to fetch vendor company types'
      );
      const payload = res && typeof res === 'object' && 'data' in res ? (res as ApiResponse<OgVendorCompanyTypesRecord[]>).data : res;
      return Array.isArray(payload) ? payload : [];
    },
  });

  return { data: query.data ?? [], loading: query.isLoading };
};
