import { ctmPrefixAPI } from './api';
import type { CtmPrefixRecord, CtmPrefixUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmPrefix = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmPrefix'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmPrefixAPI.listPrefixes(),
      });

      const createPrefixMutation = useMutation({
        mutationFn: (payload: CtmPrefixUpsertPayload) => ctmPrefixAPI.createPrefix(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmPrefix'] }),
      });

      const updatePrefixMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmPrefixUpsertPayload }) => ctmPrefixAPI.updatePrefix(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmPrefix'] }),
      });

      const deletePrefixMutation = useMutation({
        mutationFn: (id: number) => ctmPrefixAPI.deletePrefix(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmPrefix'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createPrefix: (payload: CtmPrefixUpsertPayload) => createPrefixMutation.mutateAsync(payload),
    updatePrefix: (id: number, payload: CtmPrefixUpsertPayload) => updatePrefixMutation.mutateAsync({ id, payload }),
    deletePrefix: (id: number) => deletePrefixMutation.mutateAsync(id),
  };
};
