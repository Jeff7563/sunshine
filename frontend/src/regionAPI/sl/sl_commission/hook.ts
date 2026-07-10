import { slCommissionAPI } from './api';
import type { SlCommissionRecord, SlCommissionUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlCommission = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slCommission'];

      const query = useQuery({
        queryKey,
        queryFn: () => slCommissionAPI.list(),
      });

      const createDataMutation = useMutation({
        mutationFn: (payload: SlCommissionUpsertPayload) => slCommissionAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCommission'] }),
      });

      const updateDataMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlCommissionUpsertPayload }) => slCommissionAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCommission'] }),
      });

      const deleteDataMutation = useMutation({
        mutationFn: (id: number) => slCommissionAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCommission'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createData: (payload: SlCommissionUpsertPayload) => createDataMutation.mutateAsync(payload),
    updateData: (id: number, payload: SlCommissionUpsertPayload) => updateDataMutation.mutateAsync({ id, payload }),
    deleteData: (id: number) => deleteDataMutation.mutateAsync(id),
  };
};
