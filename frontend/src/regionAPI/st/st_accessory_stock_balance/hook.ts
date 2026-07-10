import { AccessoryStockBalanceRecord } from '@/regionAPI/st/st_accessory_stock_balance/types';
import { stAccessoryStockBalanceAPI } from './api';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useStAccessoryStockBalance = () => {

      const queryClient = useQueryClient();
      const queryKey = ['stAccessoryStockBalance'];

      const query = useQuery({
        queryKey,
        queryFn: () => stAccessoryStockBalanceAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch };
};
