import { slRejectionReasonAPI } from './api';
import type { SlRejectionReasonRecord, SlRejectionReasonFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlRejectionReason = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slRejectionReason'];

      const query = useQuery({
        queryKey,
        queryFn: () => slRejectionReasonAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: SlRejectionReasonFormData) => slRejectionReasonAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slRejectionReason'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlRejectionReasonFormData }) => slRejectionReasonAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slRejectionReason'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => slRejectionReasonAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slRejectionReason'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: SlRejectionReasonFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: SlRejectionReasonFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useSlRejectionReason as useRejectionReason };
