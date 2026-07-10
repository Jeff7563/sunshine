import { pdProductConditionAPI } from './api';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductCondition = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductCondition'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductConditionAPI.listConditions(),
      });

      const createConditionMutation = useMutation({
        mutationFn: (payload: PdProductConditionUpsertPayload) => pdProductConditionAPI.createCondition(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductCondition'] }),
      });

      const updateConditionMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductConditionUpsertPayload }) => pdProductConditionAPI.updateCondition(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductCondition'] }),
      });

      const deleteConditionMutation = useMutation({
        mutationFn: (id: number) => pdProductConditionAPI.deleteCondition(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductCondition'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createCondition: (payload: PdProductConditionUpsertPayload) => createConditionMutation.mutateAsync(payload),
    updateCondition: (id: number, payload: PdProductConditionUpsertPayload) => updateConditionMutation.mutateAsync({ id, payload }),
    deleteCondition: (id: number) => deleteConditionMutation.mutateAsync(id),
  };
};
