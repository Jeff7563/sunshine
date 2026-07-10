import { stSparePartStockBalanceAPI } from './api';
import type { SparePartStockBalance } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useStSparePartStockBalance = () => {

      const queryClient = useQueryClient();
      const queryKey = ['stSparePartStockBalance'];

      const query = useQuery({
        queryKey,
        queryFn: () => stSparePartStockBalanceAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData };
};
