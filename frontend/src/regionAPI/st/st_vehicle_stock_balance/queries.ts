import { stVehicleStockBalanceAPI } from './api';
import { useQuery } from "@tanstack/react-query";

export const useStVehicleStockBalance = () => {

      const queryKey = ['stVehicleStockBalance'];

      const query = useQuery({
        queryKey,
        queryFn: () => stVehicleStockBalanceAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch };
};
