import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { prGiftFreebieTypeAPI } from './api';
import type { FreebieTypeFormData } from './types';

export const usePrGiftFreebieType = () => {
  const queryClient = useQueryClient();
  const queryKey = ['prGiftFreebieType'];

  const query = useQuery({
    queryKey,
    queryFn: () => prGiftFreebieTypeAPI.listPrGiftFreebieType(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: FreebieTypeFormData) => prGiftFreebieTypeAPI.createPrGiftFreebieType(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: FreebieTypeFormData }) =>
      prGiftFreebieTypeAPI.updatePrGiftFreebieType(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => prGiftFreebieTypeAPI.deletePrGiftFreebieType(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลประเภทของแถมได้' : null,
    refetch: query.refetch,
    createItem: (payload: FreebieTypeFormData) => createMutation.mutateAsync(payload),
    updateItem: (id: number, payload: FreebieTypeFormData) =>
      updateMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteMutation.mutateAsync(id),
  };
};

export { usePrGiftFreebieType as useFreebieType };
