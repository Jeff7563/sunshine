import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { prGiftStockAPI } from './api';
import type { GiftStockFormData } from './types';

export const usePrGiftStock = () => {
  const queryClient = useQueryClient();
  const queryKey = ['prGiftStock'];

  const query = useQuery({
    queryKey,
    queryFn: () => prGiftStockAPI.list(),
  });

  const createMutation = useMutation({
    mutationFn: (formData: GiftStockFormData) => prGiftStockAPI.create(formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: GiftStockFormData }) =>
      prGiftStockAPI.update(id, formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => prGiftStockAPI.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (formData: GiftStockFormData) => createMutation.mutateAsync(formData),
    updateItem: (id: number, formData: GiftStockFormData) =>
      updateMutation.mutateAsync({ id, formData }),
    deleteItem: (id: number) => deleteMutation.mutateAsync(id),
  };
};
