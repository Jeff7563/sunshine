import { stAccessoryStockBalanceAPI } from './api';
import { useQuery } from "@tanstack/react-query";

export const useStAccessoryStockBalance = () => {

      const queryKey = ['stAccessoryStockBalance'];

      const query = useQuery({
        queryKey,
        queryFn: () => stAccessoryStockBalanceAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch };
};
