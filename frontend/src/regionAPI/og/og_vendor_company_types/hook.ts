import { useEffect, useState } from 'react';
import { requestJson } from '../../shared';
import type { OgVendorCompanyTypesRecord } from './types';

interface ApiResponse<T> {
  data?: T;
  status?: string;
}

export const useOgVendorCompanyTypes = () => {
  const [data, setData] = useState<OgVendorCompanyTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    requestJson<ApiResponse<OgVendorCompanyTypesRecord[]> | OgVendorCompanyTypesRecord[]>(
      '/api/og-vendor-company-types',
      { method: 'GET' },
      'Failed to fetch vendor company types'
    )
      .then((res) => {
        const payload = res && typeof res === 'object' && 'data' in res ? (res as ApiResponse<OgVendorCompanyTypesRecord[]>).data : res;
        setData(Array.isArray(payload) ? payload : []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
};
