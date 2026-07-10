import { bkReturnedCheckReasonAPI } from './api';
import type { BkReturnedCheckReason, BkReturnedCheckReasonFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useBkReturnedCheckReason = () => {

      const queryClient = useQueryClient();
      const queryKey = ['bkReturnedCheckReason'];

      const query = useQuery({
        queryKey,
        queryFn: () => bkReturnedCheckReasonAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: BkReturnedCheckReasonFormData) => bkReturnedCheckReasonAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkReturnedCheckReason'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: BkReturnedCheckReasonFormData }) => bkReturnedCheckReasonAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkReturnedCheckReason'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => bkReturnedCheckReasonAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkReturnedCheckReason'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: BkReturnedCheckReasonFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: BkReturnedCheckReasonFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useBkReturnedCheckReason as useSetupReturnedCheckReason };
