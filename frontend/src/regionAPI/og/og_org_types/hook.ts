import { useQuery } from '@tanstack/react-query';
import { ogOrgTypesAPI } from './api';

export const useOgOrgTypes = () => {
  const query = useQuery({
    queryKey: ['ogOrgTypes'],
    queryFn: () => ogOrgTypesAPI.list(),
  });

  return { data: query.data ?? [], loading: query.isLoading };
};
