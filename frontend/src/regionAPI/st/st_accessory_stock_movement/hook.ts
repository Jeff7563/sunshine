import { stAccessoryStockMovementAPI } from './api';
import type { AccessoryStockMovement } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useStAccessoryStockMovement = () => {

      const queryClient = useQueryClient();
      const queryKey = ['stAccessoryStockMovement'];

      const query = useQuery({
        queryKey,
        queryFn: () => stAccessoryStockMovementAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch };
};
