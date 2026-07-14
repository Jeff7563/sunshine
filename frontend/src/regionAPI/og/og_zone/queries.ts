// RegionAPI: Hook layer
// File: og\og_zone\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and helper methods.

import { useQuery } from '@tanstack/react-query';
import { ogZoneAPI } from './api';
import type { OgZoneListParams } from './types';

export const useOgZone = (initialParams?: OgZoneListParams) => {
  const query = useQuery({
    queryKey: ['ogZone', initialParams],
    queryFn: () => ogZoneAPI.list(initialParams),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลเขตพื้นที่ได้' : null,
    refetch: query.refetch,
  };
};
