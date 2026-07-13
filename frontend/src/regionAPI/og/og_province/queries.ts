// RegionAPI: Hook layer
// File: og\og_province\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and helper methods.

import { useQuery } from '@tanstack/react-query';
import { ogProvinceAPI } from './api';
import type { OgProvinceListParams } from './types';

export const useOgProvince = (initialParams?: OgProvinceListParams) => {
  const query = useQuery({
    queryKey: ['ogProvince', initialParams],
    queryFn: () => ogProvinceAPI.list(initialParams),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลจังหวัดได้' : null,
    refetch: query.refetch,
  };
};
