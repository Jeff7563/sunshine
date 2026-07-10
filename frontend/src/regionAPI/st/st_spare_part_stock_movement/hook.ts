import { stSparePartStockMovementAPI } from './api';
import { useQuery } from "@tanstack/react-query";

export const useStSparePartStockMovement = () => {

      const queryKey = ['stSparePartStockMovement'];

      const query = useQuery({
        queryKey,
        queryFn: () => stSparePartStockMovementAPI.list(),
      });

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch };
};
