import { useQuery } from '@tanstack/react-query';
import { slBookingRefundParametersAPI } from './api';

export const useSlBookingRefundParameters = () => {
  const query = useQuery({
    queryKey: ['slBookingRefundParameters'],
    queryFn: () => slBookingRefundParametersAPI.getAll(),
  });

  return {
    statusOptions: (query.data?.statuses ?? []).filter((item) => item.is_active),
    remarkOptions: (query.data?.remarks ?? []).filter((item) => item.is_active),
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถโหลดพารามิเตอร์การอนุมัติคืนเงินมัดจำได้' : null,
    refetch: query.refetch,
  };
};

export { useSlBookingRefundParameters as useBookingRefundParameters };
