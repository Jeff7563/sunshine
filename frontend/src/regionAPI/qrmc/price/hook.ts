// RegionAPI: Hook layer
// File: qrmc/price/hook.ts
import { priceAPI } from './api';
import type { MotorcyclePrice } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useMotorcyclePrices = () => {

      const queryClient = useQueryClient();
      const queryKey = ['motorcyclePrices'];

      const query = useQuery({
        queryKey,
        queryFn: () => priceAPI.listAll(),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch };
};
