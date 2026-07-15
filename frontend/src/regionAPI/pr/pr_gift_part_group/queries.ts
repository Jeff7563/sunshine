import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { prGiftPartGroupAPI } from './api';
import type { PartGroupFormData } from './types';

export const usePrGiftPartGroup = () => {
  const queryClient = useQueryClient();
  const queryKey = ['prGiftPartGroup'];

  const query = useQuery({
    queryKey,
    queryFn: () => prGiftPartGroupAPI.listPrGiftPartGroup(),
  });

  const createMutation = useMutation({
    mutationFn: (formData: PartGroupFormData) => prGiftPartGroupAPI.createPrGiftPartGroup(formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: PartGroupFormData }) =>
      prGiftPartGroupAPI.updatePrGiftPartGroup(id, formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => prGiftPartGroupAPI.deletePrGiftPartGroup(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (formData: PartGroupFormData) => createMutation.mutateAsync(formData),
    updateItem: (id: number, formData: PartGroupFormData) =>
      updateMutation.mutateAsync({ id, formData }),
    deleteItem: (id: number) => deleteMutation.mutateAsync(id),
  };
};

export { usePrGiftPartGroup as usePartGroup };
