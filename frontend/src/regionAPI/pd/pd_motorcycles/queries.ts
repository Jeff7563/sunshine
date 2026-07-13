import { useQuery } from '@tanstack/react-query';
import { motorcyclesAPI } from './api';
import type { MotorcycleSearchParams } from './types';

export const useMotorcycles = (_searchParams?: MotorcycleSearchParams) => {
  const query = useQuery({
    queryKey: ['pdMotorcycles'],
    queryFn: () => motorcyclesAPI.getAll(),
  });

  return {
    motorcycles: query.data ?? [],
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
};

export const useMotorcycle = (id: number) => {
  const query = useQuery({
    queryKey: ['pdMotorcycle', id],
    queryFn: () => motorcyclesAPI.getById(id),
    enabled: !!id,
  });

  return {
    motorcycle: query.data ?? null,
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
};

export const useMotorcycleCategories = () => {
  const query = useQuery({
    queryKey: ['pdMotorcycleCategories'],
    queryFn: async () => {
      const [brands, types, models, colors] = await Promise.all([
        motorcyclesAPI.getBrands(),
        motorcyclesAPI.getTypes(),
        motorcyclesAPI.getModels(),
        motorcyclesAPI.getColors(),
      ]);
      return { brands, types, models, colors };
    },
  });

  return {
    brands: query.data?.brands ?? [],
    types: query.data?.types ?? [],
    models: query.data?.models ?? [],
    colors: query.data?.colors ?? [],
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
};

export default useMotorcycles;
