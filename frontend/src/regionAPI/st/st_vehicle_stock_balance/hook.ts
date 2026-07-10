import { stVehicleStockBalanceAPI } from './api';
import type { VehicleStockBalance } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useStVehicleStockBalance = () => {

      const queryClient = useQueryClient();
      const queryKey = ['stVehicleStockBalance'];

      const query = useQuery({
        queryKey,
        queryFn: () => stVehicleStockBalanceAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch };
};
