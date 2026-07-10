import { ctmAgeRangeAPI } from './api';
import type { CtmAgeRangeRecord, CtmAgeRangeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmAgeRange = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmAgeRange'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmAgeRangeAPI.listAgeRanges(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmAgeRangeUpsertPayload) => ctmAgeRangeAPI.createAgeRange(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmAgeRange'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmAgeRangeUpsertPayload }) => ctmAgeRangeAPI.updateAgeRange(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmAgeRange'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmAgeRangeAPI.deleteAgeRange(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmAgeRange'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmAgeRangeUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmAgeRangeUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
