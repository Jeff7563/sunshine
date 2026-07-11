import { useQuery } from '@tanstack/react-query';
import { ogVendorPaymentTypesAPI } from './api';

export const useOgVendorPaymentTypes = () => {
  const query = useQuery({
    queryKey: ['ogVendorPaymentTypes'],
    queryFn: () => ogVendorPaymentTypesAPI.list(),
  });

  return { data: query.data ?? [], loading: query.isLoading };
};
