import { slDepositTypeAPI } from './api';
import type { SlDepositTypeRecord, SlDepositTypeFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlDepositType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slDepositType'];

      const query = useQuery({
        queryKey,
        queryFn: () => slDepositTypeAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: SlDepositTypeFormData) => slDepositTypeAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDepositType'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlDepositTypeFormData }) => slDepositTypeAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDepositType'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => slDepositTypeAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDepositType'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: SlDepositTypeFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: SlDepositTypeFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useSlDepositType as useDepositType };
