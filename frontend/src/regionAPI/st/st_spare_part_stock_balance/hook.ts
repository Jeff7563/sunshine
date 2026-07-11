import { useQuery } from '@tanstack/react-query';
import { stSparePartStockBalanceAPI } from './api';

export const useStSparePartStockBalance = () => {
  const query = useQuery({
    queryKey: ['stSparePartStockBalance'],
    queryFn: () => stSparePartStockBalanceAPI.list(),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาดในการดึงข้อมูลสต็อกอะไหล่' : null,
    loadData: query.refetch,
  };
};
