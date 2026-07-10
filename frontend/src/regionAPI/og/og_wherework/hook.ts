// RegionAPI: Hook layer
// File: og\og_wherework\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.
import { ogWhereworkAPI } from './api';
import type { OgWhereworkListParams, OgWhereworkRecord } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useOgWherework = (initialParams?: OgWhereworkListParams) => {

      const queryClient = useQueryClient();
      const queryKey = ['ogWherework', initialParams];

      const query = useQuery({
        queryKey,
        queryFn: () => ogWhereworkAPI.list(params ?? initialParams),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch };
};
