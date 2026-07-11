import { stAccessoryStockMovementAPI } from './api';
import { useQuery } from "@tanstack/react-query";

export const useStAccessoryStockMovement = () => {

      const queryKey = ['stAccessoryStockMovement'];

      const query = useQuery({
        queryKey,
        queryFn: () => stAccessoryStockMovementAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch };
};
