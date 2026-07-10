// RegionAPI: Hook layer
// File: og\og_zone\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.
import { ogZoneAPI } from './api';
import type { OgZoneListParams, OgZoneRecord } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useOgZone = (initialParams?: OgZoneListParams) => {

      const queryClient = useQueryClient();
      const queryKey = ['ogZone', initialParams];

      const query = useQuery({
        queryKey,
        queryFn: () => ogZoneAPI.list(params ?? initialParams),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch };
};
