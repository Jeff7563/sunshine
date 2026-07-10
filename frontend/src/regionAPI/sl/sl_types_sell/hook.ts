import { slTypesSellAPI } from './api';
import type { SlTypesSellRecord, SlTypesSellUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlTypesSell = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slTypesSell'];

      const query = useQuery({
        queryKey,
        queryFn: () => slTypesSellAPI.list(),
      });

      const createDataMutation = useMutation({
        mutationFn: (payload: SlTypesSellUpsertPayload) => slTypesSellAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slTypesSell'] }),
      });

      const updateDataMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlTypesSellUpsertPayload }) => slTypesSellAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slTypesSell'] }),
      });

      const deleteDataMutation = useMutation({
        mutationFn: (id: number) => slTypesSellAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slTypesSell'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createData: (payload: SlTypesSellUpsertPayload) => createDataMutation.mutateAsync(payload),
    updateData: (id: number, payload: SlTypesSellUpsertPayload) => updateDataMutation.mutateAsync({ id, payload }),
    deleteData: (id: number) => deleteDataMutation.mutateAsync(id),
  };
};
