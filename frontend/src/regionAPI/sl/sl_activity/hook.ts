import { slActivityAPI } from './api';
import type { SlActivityRecord, SlActivityUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlActivity = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slActivity'];

      const query = useQuery({
        queryKey,
        queryFn: () => slActivityAPI.list(),
      });

      const createDataMutation = useMutation({
        mutationFn: (payload: SlActivityUpsertPayload) => slActivityAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slActivity'] }),
      });

      const updateDataMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlActivityUpsertPayload }) => slActivityAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slActivity'] }),
      });

      const deleteDataMutation = useMutation({
        mutationFn: (id: number) => slActivityAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slActivity'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createData: (payload: SlActivityUpsertPayload) => createDataMutation.mutateAsync(payload),
    updateData: (id: number, payload: SlActivityUpsertPayload) => updateDataMutation.mutateAsync({ id, payload }),
    deleteData: (id: number) => deleteDataMutation.mutateAsync(id),
  };
};
