import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pdProductUnitItemAPI } from './api';
import type { ProductUnitItemUpsertPayload } from './types';

export const usePdProductUnitItem = () => {
  const queryClient = useQueryClient();
  const queryKey = ['pdProductUnitItem'];

  const query = useQuery({
    queryKey,
    queryFn: () => pdProductUnitItemAPI.list(),
  });

  const createUnitItemMutation = useMutation({
    mutationFn: (payload: ProductUnitItemUpsertPayload) => pdProductUnitItemAPI.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateUnitItemMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ProductUnitItemUpsertPayload }) =>
      pdProductUnitItemAPI.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteUnitItemMutation = useMutation({
    mutationFn: (id: number) => pdProductUnitItemAPI.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createUnitItem: (payload: ProductUnitItemUpsertPayload) =>
      createUnitItemMutation.mutateAsync(payload),
    updateUnitItem: (id: number, payload: ProductUnitItemUpsertPayload) =>
      updateUnitItemMutation.mutateAsync({ id, payload }),
    deleteUnitItem: (id: number) => deleteUnitItemMutation.mutateAsync(id),
  };
};
