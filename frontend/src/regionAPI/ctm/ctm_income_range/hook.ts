import { ctmIncomeRangeAPI } from './api';
import type { CtmIncomeRangeRecord, CtmIncomeRangeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmIncomeRange = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmIncomeRange'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmIncomeRangeAPI.listIncomeRanges(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmIncomeRangeUpsertPayload) => ctmIncomeRangeAPI.createIncomeRange(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmIncomeRange'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmIncomeRangeUpsertPayload }) => ctmIncomeRangeAPI.updateIncomeRange(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmIncomeRange'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmIncomeRangeAPI.deleteIncomeRange(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmIncomeRange'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmIncomeRangeUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmIncomeRangeUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
