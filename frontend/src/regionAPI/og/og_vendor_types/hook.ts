import { useQuery } from '@tanstack/react-query';
import { ogVendorTypesAPI } from './api';

export const useOgVendorTypes = () => {
  const query = useQuery({
    queryKey: ['ogVendorTypes'],
    queryFn: () => ogVendorTypesAPI.list(),
  });

  return { data: query.data ?? [], loading: query.isLoading };
};
