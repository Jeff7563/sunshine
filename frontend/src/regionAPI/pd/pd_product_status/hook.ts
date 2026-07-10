import { pdProductStatusAPI } from './api';
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductStatus = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductStatus'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductStatusAPI.listStatuses(),
      });

      const createStatusMutation = useMutation({
        mutationFn: (payload: PdProductStatusUpsertPayload) => pdProductStatusAPI.createStatus(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductStatus'] }),
      });

      const updateStatusMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductStatusUpsertPayload }) => pdProductStatusAPI.updateStatus(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductStatus'] }),
      });

      const deleteStatusMutation = useMutation({
        mutationFn: (id: number) => pdProductStatusAPI.deleteStatus(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductStatus'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createStatus: (payload: PdProductStatusUpsertPayload) => createStatusMutation.mutateAsync(payload),
    updateStatus: (id: number, payload: PdProductStatusUpsertPayload) => updateStatusMutation.mutateAsync({ id, payload }),
    deleteStatus: (id: number) => deleteStatusMutation.mutateAsync(id),
  };
};
