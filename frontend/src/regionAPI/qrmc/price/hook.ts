// RegionAPI: Hook layer
// File: qrmc/price/hook.ts
import { priceAPI } from './api';
import { useQuery } from "@tanstack/react-query";

export const useMotorcyclePrices = () => {

      const queryKey = ['motorcyclePrices'];

      const query = useQuery({
        queryKey,
        queryFn: () => priceAPI.listAll(),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch };
};
