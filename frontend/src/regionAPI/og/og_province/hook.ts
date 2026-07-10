// RegionAPI: Hook layer
// File: og\og_province\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.
import { ogProvinceAPI } from './api';
import type { OgProvinceListParams, OgProvinceRecord } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useOgProvince = (initialParams?: OgProvinceListParams) => {

      const queryClient = useQueryClient();
      const queryKey = ['ogProvince', initialParams];

      const query = useQuery({
        queryKey,
        queryFn: () => ogProvinceAPI.list(params ?? initialParams),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch };
};
