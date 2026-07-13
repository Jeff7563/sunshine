// RegionAPI: Hook layer
// File: og\og_wherework\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and helper methods.

import { useQuery } from '@tanstack/react-query';
import { ogWhereworkAPI } from './api';
import type { OgWhereworkListParams } from './types';

export const useOgWherework = (initialParams?: OgWhereworkListParams) => {
  const query = useQuery({
    queryKey: ['ogWherework', initialParams],
    queryFn: () => ogWhereworkAPI.list(initialParams),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลเขตได้' : null,
    refetch: query.refetch,
  };
};
